import { createHash } from 'node:crypto';
import pg from 'pg';

const { Pool } = pg;

/**
 * 旧库（education）→ 新库（education_v2 / 唯一 Schema: education）
 * 完整业务表迁移脚本（确定性 UUID、幂等 ON CONFLICT DO NOTHING、默认支持 --dry-run）
 *
 * 字段均已对照 2026-12-31 从 agentedu-final-database-1 导出的 34 张表 / 323 列真实结构核实。
 *
 * 用法：
 *   LEGACY_DATABASE_URL="postgresql://..." \
 *   TARGET_DATABASE_URL="postgresql://..." \
 *   pnpm --filter @acp/infra db:migrate-legacy-all -- --dry-run
 *
 * 正式写入（演练确认无误且已备份老库后）：
 *   去掉 -- --dry-run 即可。
 */

const DRY_RUN = process.argv.includes('--dry-run');

/** 生成确定性 UUID（相同旧 ID 每次运行都映射到完全相同的 UUID，保证可安全重跑） */
function deterministicUuid(namespace: string, key: string): string {
  const hash = createHash('sha256').update(`${namespace}:${key}`).digest('hex');
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `5${hash.slice(13, 16)}`,
    `8${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join('-');
}

/** 兼容旧库 teacher.* 的 bigint 毫秒时间戳 与 student.* 的 timestamptz */
function toDate(val: unknown): Date {
  if (!val) return new Date();
  if (val instanceof Date) return val;
  if (typeof val === 'number' || typeof val === 'bigint') {
    const num = Number(val);
    return new Date(num > 1e12 ? num : num * 1000);
  }
  const str = String(val);
  if (/^\d+$/.test(str)) {
    const num = Number(str);
    return new Date(num > 1e12 ? num : num * 1000);
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function mapLegacyRole(role: string, isSuperuser: boolean): string {
  if (isSuperuser) return 'admin';
  if (role === 'observer') return 'ops';
  if (role === 'teacher' || role === 'student' || role === 'admin' || role === 'ops') {
    return role;
  }
  return 'student';
}

function mapMasteryStars(stars: unknown): number {
  const n = Number(stars ?? 0);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(4, Math.round(n)));
}

function mapMasteryStatus(status: unknown): string {
  const s = String(status ?? 'partial');
  if (s === 'misconception' || s === 'partial' || s === 'verify' || s === 'mastered') return s;
  return 'partial';
}

function mapReportKind(kind: unknown): string {
  return String(kind ?? '') === 'classroom' ? 'classroom' : 'after_class';
}

async function main() {
  const legacyUrl = process.env.LEGACY_DATABASE_URL;
  const targetUrl = process.env.TARGET_DATABASE_URL ?? process.env.DATABASE_MIGRATE_URL;
  if (!legacyUrl || !targetUrl) {
    throw new Error('请设置环境变量 LEGACY_DATABASE_URL 与 TARGET_DATABASE_URL');
  }

  console.log(`=== 开始全量迁移（模式：${DRY_RUN ? 'DRY RUN 只读预览' : '写入目标库'}）===`);
  const legacy = new Pool({ connectionString: legacyUrl, max: 2 });
  const target = new Pool({ connectionString: targetUrl, max: 2 });

  try {
    // ---- 1. users ----
    const usersRes = await legacy.query(
      `SELECT id, email, hashed_password, full_name, role, is_active, is_superuser, created_at FROM public."user" ORDER BY created_at ASC NULLS LAST`,
    );
    const validUserIds = new Set<string>();
    let firstUserId: string | null = null;
    for (const r of usersRes.rows) {
      validUserIds.add(String(r.id).toLowerCase());
      if (!firstUserId) firstUserId = String(r.id).toLowerCase();
    }
    if (!DRY_RUN) {
      let ins = 0;
      for (const r of usersRes.rows) {
        const res = await target.query(
          `INSERT INTO education.users (id, email, hashed_password, full_name, role, is_active, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,now())
           ON CONFLICT (email) DO NOTHING`,
          [
            r.id,
            String(r.email).trim().toLowerCase(),
            r.hashed_password,
            r.full_name ?? null,
            mapLegacyRole(String(r.role ?? 'student'), Boolean(r.is_superuser)),
            Boolean(r.is_active),
            toDate(r.created_at),
          ],
        );
        ins += res.rowCount ?? 0;
      }
      console.log(`[users] 源 ${usersRes.rowCount} / 新插入 ${ins}`);
    } else {
      console.log(`[users] 源 ${usersRes.rowCount}`);
    }

    // ---- 2. courses + teacher_course_link 映射 ----
    const coursesRes = await legacy.query(
      `SELECT id, owner_id, title, description, enroll_code, created_at FROM public.course ORDER BY created_at ASC NULLS LAST`,
    );
    const validCourseIds = new Set<string>();
    for (const r of coursesRes.rows) validCourseIds.add(String(r.id).toLowerCase());

    const linkRes = await legacy.query(`SELECT course_id, external_course_id FROM public.teacher_course_link`);
    const extCourseToCourseId = new Map<string, string>();
    for (const r of linkRes.rows) {
      extCourseToCourseId.set(String(r.external_course_id), String(r.course_id).toLowerCase());
    }
    const resolveCourseId = (raw: unknown): string | null => {
      const s = String(raw ?? '');
      if (!s) return null;
      const lower = s.toLowerCase();
      if (validCourseIds.has(lower)) return lower;
      const mapped = extCourseToCourseId.get(s);
      if (mapped && validCourseIds.has(mapped)) return mapped;
      return null;
    };

    if (!DRY_RUN) {
      let ins = 0;
      for (const r of coursesRes.rows) {
        const res = await target.query(
          `INSERT INTO education.courses (id, owner_id, title, description, enroll_code, status, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,'draft',$6,now())
           ON CONFLICT (id) DO NOTHING`,
          [r.id, r.owner_id, r.title, r.description ?? null, r.enroll_code ?? null, toDate(r.created_at)],
        );
        ins += res.rowCount ?? 0;
      }
      console.log(`[courses] 源 ${coursesRes.rowCount} / 新插入 ${ins}`);
    } else {
      console.log(`[courses] 源 ${coursesRes.rowCount}（link 映射 ${extCourseToCourseId.size} 条）`);
    }

    // ---- 3. enrollments ----
    const enrollRes = await legacy.query(`SELECT id, course_id, student_id, created_at FROM public.enrollment`);
    if (!DRY_RUN) {
      let ins = 0;
      for (const r of enrollRes.rows) {
        const res = await target.query(
          `INSERT INTO education.enrollments (id, course_id, student_id, created_at)
           VALUES ($1,$2,$3,$4)
           ON CONFLICT (course_id, student_id) DO NOTHING`,
          [r.id, r.course_id, r.student_id, toDate(r.created_at)],
        );
        ins += res.rowCount ?? 0;
      }
      console.log(`[enrollments] 源 ${enrollRes.rowCount} / 新插入 ${ins}`);
    } else {
      console.log(`[enrollments] 源 ${enrollRes.rowCount}`);
    }

    // ---- 4. course_roster (public.course_student_profile) ----
    const rosterRes = await legacy.query(
      `SELECT course_id, student_number, name, major, grade, gender, user_id, updated_at FROM public.course_student_profile`,
    );
    if (!DRY_RUN) {
      let ins = 0;
      for (const r of rosterRes.rows) {
        const cid = resolveCourseId(r.course_id);
        if (!cid) continue;
        const linked = r.user_id && validUserIds.has(String(r.user_id).toLowerCase()) ? r.user_id : null;
        const res = await target.query(
          `INSERT INTO education.course_roster (id, course_id, student_no, student_name, major, grade, gender, linked_user_id, version, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,1,$9)
           ON CONFLICT (course_id, student_no) DO NOTHING`,
          [
            deterministicUuid('roster', `${cid}:${r.student_number}`),
            cid,
            r.student_number,
            r.name,
            r.major ?? null,
            r.grade ?? null,
            r.gender ?? null,
            linked,
            toDate(r.updated_at),
          ],
        );
        ins += res.rowCount ?? 0;
      }
      console.log(`[course_roster] 源 ${rosterRes.rowCount} / 新插入 ${ins}`);
    } else {
      console.log(`[course_roster] 源 ${rosterRes.rowCount}`);
    }

    // ---- 5. media_assets (material_files + artifact_files) ----
    const matFilesRes = await legacy.query(
      `SELECT storage_key, material_id, course_id, file_name, mime_type, size_bytes, sha256, created_at FROM teacher.mentra_course_material_files`,
    );
    const artFilesRes = await legacy.query(
      `SELECT storage_key, artifact_id, file_name, mime_type, size_bytes, sha256, created_at FROM teacher.mentra_artifact_files`,
    );
    const shaToAssetId = new Map<string, string>();
    const materialIdToAssetId = new Map<string, string>();
    for (const r of [...matFilesRes.rows, ...artFilesRes.rows]) {
      const sha = String(r.sha256);
      const assetId = shaToAssetId.get(sha) ?? deterministicUuid('media_asset', sha);
      shaToAssetId.set(sha, assetId);
      if ('material_id' in r && r.material_id) {
        materialIdToAssetId.set(String(r.material_id), assetId);
      }
    }
    if (!DRY_RUN) {
      let ins = 0;
      for (const r of [...matFilesRes.rows, ...artFilesRes.rows]) {
        const sha = String(r.sha256);
        const assetId = shaToAssetId.get(sha)!;
        const res = await target.query(
          `INSERT INTO education.media_assets (id, sha256, storage_key, mime_type, size_bytes, ref_count, created_at)
           VALUES ($1,$2,$3,$4,$5,1,$6)
           ON CONFLICT (sha256) DO NOTHING`,
          [assetId, sha, r.storage_key, r.mime_type, Number(r.size_bytes ?? 0), toDate(r.created_at)],
        );
        ins += res.rowCount ?? 0;
      }
      console.log(`[media_assets] 源 ${matFilesRes.rowCount}+${artFilesRes.rowCount} / 去重后新插入 ${ins}`);
    } else {
      console.log(`[media_assets] 源 ${matFilesRes.rowCount}+${artFilesRes.rowCount}（去重后 ${shaToAssetId.size}）`);
    }

    // ---- 6. course_materials (mentra_material_extractions) ----
    const matExtRes = await legacy.query(
      `SELECT material_id, course_id, source_sha256, payload, created_at, updated_at FROM teacher.mentra_material_extractions`,
    );
    if (!DRY_RUN) {
      let ins = 0;
      for (const r of matExtRes.rows) {
        const cid = resolveCourseId(r.course_id);
        const assetId = materialIdToAssetId.get(String(r.material_id)) ?? shaToAssetId.get(String(r.source_sha256));
        if (!cid || !assetId) continue;
        const payload = (r.payload ?? {}) as Record<string, unknown>;
        const res = await target.query(
          `INSERT INTO education.course_materials (id, course_id, asset_id, file_name, source_sha256, parse_status, extracted_text, page_chunks, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,'ready',$6,$7::jsonb,$8,$9)
           ON CONFLICT (id) DO NOTHING`,
          [
            deterministicUuid('material', String(r.material_id)),
            cid,
            assetId,
            String(payload.fileName ?? payload.file_name ?? r.material_id),
            r.source_sha256,
            typeof payload.text === 'string' ? payload.text : null,
            JSON.stringify(payload.pages ?? payload.chunks ?? null),
            toDate(r.created_at),
            toDate(r.updated_at),
          ],
        );
        ins += res.rowCount ?? 0;
      }
      console.log(`[course_materials] 源 ${matExtRes.rowCount} / 新插入 ${ins}`);
    } else {
      console.log(`[course_materials] 源 ${matExtRes.rowCount}`);
    }

    // ---- 7. classrooms (mentra_classrooms) ----
    const clsRes = await legacy.query(
      `SELECT id, course_id, stage, scenes, payload, created_at, updated_at FROM teacher.mentra_classrooms`,
    );
    const classroomUuidMap = new Map<string, string>();
    for (const r of clsRes.rows) classroomUuidMap.set(String(r.id), deterministicUuid('classroom', String(r.id)));
    if (!DRY_RUN) {
      let ins = 0;
      let skipped = 0;
      for (const r of clsRes.rows) {
        const cid = resolveCourseId(r.course_id);
        if (!cid) {
          skipped++;
          continue;
        }
        const payload = (r.payload ?? {}) as Record<string, unknown>;
        const stage = (r.stage ?? {}) as Record<string, unknown>;
        const res = await target.query(
          `INSERT INTO education.classrooms (id, course_id, title, outline, scenes, revision, created_at, updated_at)
           VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,1,$6,$7)
           ON CONFLICT (id) DO NOTHING`,
          [
            classroomUuidMap.get(String(r.id))!,
            cid,
            String(payload.title ?? stage.title ?? `课件 ${r.id}`),
            JSON.stringify(stage),
            JSON.stringify(r.scenes ?? []),
            toDate(r.created_at),
            toDate(r.updated_at),
          ],
        );
        ins += res.rowCount ?? 0;
      }
      console.log(`[classrooms] 源 ${clsRes.rowCount} / 新插入 ${ins} / 跳过孤立 ${skipped}`);
    } else {
      console.log(`[classrooms] 源 ${clsRes.rowCount}`);
    }

    // ---- 8. course_artifacts (mentra_course_artifacts) ----
    const artRes = await legacy.query(
      `SELECT id, course_id, artifact_type, status, payload, created_at, updated_at FROM teacher.mentra_course_artifacts`,
    );
    if (!DRY_RUN) {
      let ins = 0;
      for (const r of artRes.rows) {
        const cid = resolveCourseId(r.course_id);
        if (!cid) continue;
        const payload = (r.payload ?? {}) as Record<string, unknown>;
        const res = await target.query(
          `INSERT INTO education.course_artifacts (id, course_id, artifact_type, title, markdown_content, status, created_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT (id) DO NOTHING`,
          [
            deterministicUuid('artifact', String(r.id)),
            cid,
            String(r.artifact_type),
            String(payload.title ?? r.artifact_type),
            String(payload.markdown ?? payload.content ?? ''),
            String(r.status === 'published' || r.status === 'approved' ? r.status : 'review'),
            toDate(r.created_at),
            toDate(r.updated_at),
          ],
        );
        ins += res.rowCount ?? 0;
      }
      console.log(`[course_artifacts] 源 ${artRes.rowCount} / 新插入 ${ins}`);
    } else {
      console.log(`[course_artifacts] 源 ${artRes.rowCount}`);
    }

    // ---- 9. student_sessions / commands / messages / mastery / events(+playback_progress) / reports ----
    const ssRes = await legacy.query(
      `SELECT session_key, user_id, course_id, publication_id, publication_version, classroom_id, started_at, last_active_at, ended_at, state_version, snapshot FROM student.student_sessions`,
    );
    const sessionKeyToUuid = new Map<string, string>();
    const pubIdSet = new Set<string>();
    const fallbackClassroomByCourse = new Map<string, string>();

    if (!DRY_RUN) {
      // 为每门需要挂载 publication 的课程准备默认 node 和 fallback classroom
      const existingCls = await target.query(`SELECT id, course_id FROM education.classrooms`);
      for (const row of existingCls.rows) {
        const cid = String(row.course_id).toLowerCase();
        if (!fallbackClassroomByCourse.has(cid)) fallbackClassroomByCourse.set(cid, String(row.id));
      }

      let pubIns = 0;
      for (const r of ssRes.rows) {
        const pubId = String(r.publication_id);
        const cid = resolveCourseId(r.course_id);
        if (!cid || pubIdSet.has(pubId)) continue;
        const clsUuid =
          (r.classroom_id ? classroomUuidMap.get(String(r.classroom_id)) : undefined) ??
          fallbackClassroomByCourse.get(cid);
        if (!clsUuid || !firstUserId) continue;

        const nodeId = deterministicUuid('default_node', cid);
        await target.query(
          `INSERT INTO education.course_nodes (id, course_id, node_type, title, sort_order, is_published)
           VALUES ($1,$2,'lesson','迁移默认课时',0,true)
           ON CONFLICT (id) DO NOTHING`,
          [nodeId, cid],
        );

        const pubRes = await target.query(
          `INSERT INTO education.course_publications (id, course_id, node_id, classroom_id, publisher_id, version, snapshot_scenes, published_at)
           VALUES ($1,$2,$3,$4,$5,$6,'[]'::jsonb,$7)
           ON CONFLICT (id) DO NOTHING`,
          [
            pubId,
            cid,
            nodeId,
            clsUuid,
            firstUserId,
            Number(r.publication_version ?? 1),
            toDate(r.started_at),
          ],
        );
        pubIns += pubRes.rowCount ?? 0;
        pubIdSet.add(pubId);
      }
      console.log(`[course_publications(stub)] 新插入 ${pubIns}`);

      let ssIns = 0;
      for (const r of ssRes.rows) {
        const cid = resolveCourseId(r.course_id);
        const uid = String(r.user_id).toLowerCase();
        const pubId = String(r.publication_id);
        if (!cid || !validUserIds.has(uid) || !pubIdSet.has(pubId)) continue;
        const sid = deterministicUuid('student_session', String(r.session_key));
        const res = await target.query(
          `INSERT INTO education.student_sessions (id, session_key, user_id, course_id, publication_id, mode, phase, state_version, snapshot, started_at, ended_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,'active','watching',$6,$7::jsonb,$8,$9,$10)
           ON CONFLICT (session_key) DO NOTHING`,
          [
            sid,
            r.session_key,
            uid,
            cid,
            pubId,
            Number(r.state_version ?? 1),
            JSON.stringify(r.snapshot ?? {}),
            toDate(r.started_at),
            r.ended_at ? toDate(r.ended_at) : null,
            toDate(r.last_active_at),
          ],
        );
        sessionKeyToUuid.set(String(r.session_key), sid);
        ssIns += res.rowCount ?? 0;
      }
      console.log(`[student_sessions] 源 ${ssRes.rowCount} / 新插入 ${ssIns}`);
    } else {
      console.log(`[student_sessions] 源 ${ssRes.rowCount}`);
    }

    // ---- 10. student_commands / messages / mastery / learning_events(+playback_progress) / reports ----
    const counts = await legacy.query(`
      SELECT
        (SELECT count(*) FROM student.student_commands) AS cmds,
        (SELECT count(*) FROM student.student_messages) AS msgs,
        (SELECT count(*) FROM student.knowledge_mastery) AS mastery,
        (SELECT count(*) FROM student.learning_events) AS events,
        (SELECT count(*) FROM student.playback_progress) AS playback,
        (SELECT count(*) FROM student.after_class_reports) AS reports
    `);
    const c = counts.rows[0]!;
    if (DRY_RUN) {
      console.log(`[student_commands] 源 ${c.cmds}`);
      console.log(`[student_messages] 源 ${c.msgs}`);
      console.log(`[knowledge_mastery] 源 ${c.mastery}`);
      console.log(`[learning_events] 源 ${c.events} + playback_progress ${c.playback}`);
      console.log(`[student_reports] 源 ${c.reports}`);
    } else {
      // commands
      const cmdRes = await legacy.query(
        `SELECT session_key, command_id, accepted_version, status, created_at FROM student.student_commands`,
      );
      let cmdIns = 0;
      for (const r of cmdRes.rows) {
        const sid = sessionKeyToUuid.get(String(r.session_key));
        if (!sid) continue;
        const status = ['running', 'completed', 'aborted', 'failed'].includes(String(r.status))
          ? String(r.status)
          : 'completed';
        const res = await target.query(
          `INSERT INTO education.student_commands (id, session_id, command_id, expected_state_version, status, created_at)
           VALUES ($1,$2,$3,$4,$5,$6)
           ON CONFLICT (session_id, command_id) DO NOTHING`,
          [
            deterministicUuid('cmd', `${sid}:${r.command_id}`),
            sid,
            r.command_id,
            Number(r.accepted_version ?? 1),
            status,
            toDate(r.created_at),
          ],
        );
        cmdIns += res.rowCount ?? 0;
      }
      console.log(`[student_commands] 源 ${cmdRes.rowCount} / 新插入 ${cmdIns}`);

      // messages
      const msgRes = await legacy.query(
        `SELECT session_key, seq, role, phase, content, created_at FROM student.student_messages`,
      );
      let msgIns = 0;
      for (const r of msgRes.rows) {
        const sid = sessionKeyToUuid.get(String(r.session_key));
        if (!sid) continue;
        const role = ['student', 'assistant', 'system'].includes(String(r.role)) ? String(r.role) : 'assistant';
        const res = await target.query(
          `INSERT INTO education.student_messages (id, session_id, seq, role, phase, content, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7)
           ON CONFLICT (session_id, seq) DO NOTHING`,
          [
            deterministicUuid('msg', `${sid}:${r.seq}`),
            sid,
            Number(r.seq),
            role,
            r.phase ?? null,
            r.content ?? '',
            toDate(r.created_at),
          ],
        );
        msgIns += res.rowCount ?? 0;
      }
      console.log(`[student_messages] 源 ${msgRes.rowCount} / 新插入 ${msgIns}`);

      // mastery
      const kmRes = await legacy.query(
        `SELECT session_key, user_id, publication_id, knowledge_point_id, stars, status, evidence, updated_at FROM student.knowledge_mastery`,
      );
      let kmIns = 0;
      for (const r of kmRes.rows) {
        const sid = sessionKeyToUuid.get(String(r.session_key));
        const uid = String(r.user_id).toLowerCase();
        const pubId = String(r.publication_id);
        if (!sid || !validUserIds.has(uid) || !pubIdSet.has(pubId)) continue;
        const res = await target.query(
          `INSERT INTO education.knowledge_mastery (id, session_id, user_id, publication_id, kp_key, stars, status, evidence_quotes, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9)
           ON CONFLICT (session_id, kp_key) DO NOTHING`,
          [
            deterministicUuid('mastery', `${sid}:${r.knowledge_point_id}`),
            sid,
            uid,
            pubId,
            r.knowledge_point_id,
            mapMasteryStars(r.stars),
            mapMasteryStatus(r.status),
            JSON.stringify(r.evidence ? [r.evidence] : []),
            toDate(r.updated_at),
          ],
        );
        kmIns += res.rowCount ?? 0;
      }
      console.log(`[knowledge_mastery] 源 ${kmRes.rowCount} / 新插入 ${kmIns}`);

      // learning_events（按 id 分页 200 行 + 透传 payload::text，避免 1.1 GB 未压缩 JSON 触发容器 OOM）
      let lastEventId = 0;
      let evTotal = 0;
      let evIns = 0;
      const EVENT_PAGE_SIZE = 200;
      while (true) {
        const evRes = await legacy.query(
          `SELECT id, session_key, event_type, event_id, payload::text AS payload_text, created_at
           FROM student.learning_events
           WHERE id > $1
           ORDER BY id ASC
           LIMIT $2`,
          [lastEventId, EVENT_PAGE_SIZE],
        );
        if (evRes.rows.length === 0) break;
        for (const r of evRes.rows) {
          lastEventId = Number(r.id);
          evTotal++;
          const sid = sessionKeyToUuid.get(String(r.session_key));
          if (!sid) continue;
          const eventId = r.event_id ? String(r.event_id) : `legacy_ev_${r.id}`;
          const res = await target.query(
            `INSERT INTO education.learning_events (id, session_id, event_type, event_id, payload, created_at)
             VALUES ($1,$2,$3,$4,$5::jsonb,$6)
             ON CONFLICT (session_id, event_type, event_id) WHERE event_id IS NOT NULL DO NOTHING`,
            [
              deterministicUuid('event', `${sid}:${r.event_type}:${eventId}`),
              sid,
              String(r.event_type),
              eventId,
              r.payload_text ?? '{}',
              toDate(r.created_at),
            ],
          );
          evIns += res.rowCount ?? 0;
        }
        if (evRes.rows.length < EVENT_PAGE_SIZE) break;
      }
      const pbRes = await legacy.query(
        `SELECT session_key, classroom_id, scene_id, segment_id, completed_at FROM student.playback_progress`,
      );
      let pbIns = 0;
      for (const r of pbRes.rows) {
        const sid = sessionKeyToUuid.get(String(r.session_key));
        if (!sid) continue;
        const eventId = `${r.classroom_id}:${r.scene_id}:${r.segment_id ?? ''}`;
        const res = await target.query(
          `INSERT INTO education.learning_events (id, session_id, event_type, event_id, payload, created_at)
           VALUES ($1,$2,'playback_progress',$3,$4::jsonb,$5)
           ON CONFLICT (session_id, event_type, event_id) WHERE event_id IS NOT NULL DO NOTHING`,
          [
            deterministicUuid('playback', `${sid}:${eventId}`),
            sid,
            eventId,
            JSON.stringify({
              classroomId: r.classroom_id,
              sceneId: r.scene_id,
              segmentId: r.segment_id ?? null,
            }),
            toDate(r.completed_at),
          ],
        );
        pbIns += res.rowCount ?? 0;
      }
      console.log(`[learning_events] 事件 ${evTotal}→${evIns} | playback_progress ${pbRes.rowCount}→${pbIns}`);

      // student_reports
      const rpRes = await legacy.query(
        `SELECT session_key, report_kind, version, payload, teacher_summary, created_at FROM student.after_class_reports`,
      );
      let rpIns = 0;
      for (const r of rpRes.rows) {
        const sid = sessionKeyToUuid.get(String(r.session_key));
        if (!sid) continue;
        const kind = mapReportKind(r.report_kind);
        const ver = Number(r.version ?? 1);
        const res = await target.query(
          `INSERT INTO education.student_reports (id, session_id, report_kind, version, payload, teacher_summary, created_at)
           VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7)
           ON CONFLICT (session_id, report_kind, version) DO NOTHING`,
          [
            deterministicUuid('report', `${sid}:${kind}:${ver}`),
            sid,
            kind,
            ver,
            JSON.stringify(r.payload ?? {}),
            r.teacher_summary ?? null,
            toDate(r.created_at),
          ],
        );
        rpIns += res.rowCount ?? 0;
      }
      console.log(`[student_reports] 源 ${rpRes.rowCount} / 新插入 ${rpIns}`);
    }

    console.log('=== 迁移脚本执行完毕 ===');
  } finally {
    await legacy.end();
    await target.end();
  }
}

main().catch((err) => {
  console.error('迁移失败：', err);
  process.exit(1);
});
