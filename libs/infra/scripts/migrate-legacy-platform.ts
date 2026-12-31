import pg from 'pg';

const { Pool } = pg;

/**
 * 旧库（education）→ 新库（education_v2 / 唯一 Schema: education）
 * 第一阶段 platform 核心表迁移演练脚本（幂等可重跑，默认支持 --dry-run）
 *
 * 已迁移（字段已对照旧项目 platform/backend/app/models.py 核实）：
 * 1. public.user        → education.users       （保留 $argon2id$ / $2b$ 密码；is_superuser → admin；observer → ops）
 * 2. public.course      → education.courses     （保留原 UUID 与 8 位 enroll_code）
 * 3. public.enrollment  → education.enrollments （保留原选课关系，防重复）
 *
 * 待师生端定型后补齐的业务表迁移（后续在此脚本追加）：
 * - teacher.mentra_courses.payload → education.course_nodes（拆树）
 * - teacher.mentra_* → education.{course_roster,course_materials,course_lesson_files,course_artifacts,classrooms,course_publications}
 * - student.* → education.{lesson_knowledge_points,student_sessions,student_commands,student_messages,knowledge_mastery,learning_events,student_reports}
 * - 拍板口径：student.playback_progress（1,098 行）优先迁入 education.learning_events（event_type = 'playback_progress'）
 *
 * 使用示例：
 *   LEGACY_DATABASE_URL=postgresql://... TARGET_DATABASE_URL=postgresql://... pnpm --filter @acp/infra db:migrate-legacy -- --dry-run
 */

const DRY_RUN = process.argv.includes('--dry-run');

function mapLegacyRole(role: string, isSuperuser: boolean): string {
  if (isSuperuser) return 'admin';
  if (role === 'observer') return 'ops';
  if (role === 'teacher' || role === 'student' || role === 'admin' || role === 'ops') {
    return role;
  }
  return 'student';
}

async function main() {
  const legacyUrl = process.env.LEGACY_DATABASE_URL;
  const targetUrl = process.env.TARGET_DATABASE_URL ?? process.env.DATABASE_MIGRATE_URL;

  if (!legacyUrl || !targetUrl) {
    throw new Error('请设置环境变量 LEGACY_DATABASE_URL 与 TARGET_DATABASE_URL');
  }

  console.log(`开始迁移 platform 核心表（模式：${DRY_RUN ? 'DRY RUN 只读预览' : '写入目标库'}）…`);

  const legacyPool = new Pool({ connectionString: legacyUrl, max: 2 });
  const targetPool = new Pool({ connectionString: targetUrl, max: 2 });

  try {
    // 1. 迁移 users
    const usersRes = await legacyPool.query(`
      SELECT id, email, hashed_password, full_name, role, is_active, is_superuser, created_at
      FROM public."user"
      ORDER BY created_at ASC NULLS LAST
    `);
    console.log(`[users] 源库读取 ${usersRes.rowCount ?? 0} 行`);

    if (!DRY_RUN) {
      let inserted = 0;
      for (const row of usersRes.rows) {
        const mappedRole = mapLegacyRole(String(row.role ?? 'student'), Boolean(row.is_superuser));
        const res = await targetPool.query(
          `
            INSERT INTO education.users (
              id, email, hashed_password, full_name, role, is_active, created_at, updated_at
            )
            VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, now()), now())
            ON CONFLICT (email) DO NOTHING
          `,
          [
            row.id,
            String(row.email).trim().toLowerCase(),
            row.hashed_password,
            row.full_name ?? null,
            mappedRole,
            Boolean(row.is_active),
            row.created_at ?? null,
          ],
        );
        inserted += res.rowCount ?? 0;
      }
      console.log(`[users] 新库新插入 ${inserted} 行（已存在自动跳过）`);
    }

    // 2. 迁移 courses
    const coursesRes = await legacyPool.query(`
      SELECT id, owner_id, title, description, enroll_code, created_at
      FROM public.course
      ORDER BY created_at ASC NULLS LAST
    `);
    console.log(`[courses] 源库读取 ${coursesRes.rowCount ?? 0} 行`);

    if (!DRY_RUN) {
      let inserted = 0;
      for (const row of coursesRes.rows) {
        const res = await targetPool.query(
          `
            INSERT INTO education.courses (
              id, owner_id, title, description, enroll_code, status, created_at, updated_at
            )
            VALUES ($1, $2, $3, $4, $5, 'draft', COALESCE($6, now()), now())
            ON CONFLICT (id) DO NOTHING
          `,
          [
            row.id,
            row.owner_id,
            row.title,
            row.description ?? null,
            row.enroll_code ?? null,
            row.created_at ?? null,
          ],
        );
        inserted += res.rowCount ?? 0;
      }
      console.log(`[courses] 新库新插入 ${inserted} 行（已存在自动跳过）`);
    }

    // 3. 迁移 enrollments
    const enrollRes = await legacyPool.query(`
      SELECT id, course_id, student_id, created_at
      FROM public.enrollment
      ORDER BY created_at ASC NULLS LAST
    `);
    console.log(`[enrollments] 源库读取 ${enrollRes.rowCount ?? 0} 行`);

    if (!DRY_RUN) {
      let inserted = 0;
      for (const row of enrollRes.rows) {
        const res = await targetPool.query(
          `
            INSERT INTO education.enrollments (id, course_id, student_id, created_at)
            VALUES ($1, $2, $3, COALESCE($4, now()))
            ON CONFLICT (course_id, student_id) DO NOTHING
          `,
          [row.id, row.course_id, row.student_id, row.created_at ?? null],
        );
        inserted += res.rowCount ?? 0;
      }
      console.log(`[enrollments] 新库新插入 ${inserted} 行（已存在自动跳过）`);
    }

    console.log('迁移脚本执行完成。');
  } finally {
    await legacyPool.end();
    await targetPool.end();
  }
}

main().catch((err) => {
  console.error('迁移失败：', err);
  process.exit(1);
});
