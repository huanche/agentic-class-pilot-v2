import { hostname } from 'node:os';
import type { JobPool } from '@acp/contracts/jobs';
import { closePgPool, getPgPool } from '@acp/infra/db';
import { studentJobHandlers } from './jobs/student/index';
import { teacherJobHandlers } from './jobs/teacher/index';
import type { ClaimedJob, JobDomain, JobHandlerRegistry } from './types';

/**
 * apps/worker 通用抢任务调度壳（基座维护）
 * - 分别轮询 education.teacher_jobs 与 education.student_jobs 两张物理隔离的任务表
 * - 支持 fast / heavy 两池，使用 PostgreSQL FOR UPDATE SKIP LOCKED 安全抢占
 * - 超时（timeout_at < now()）的僵死任务会自动被重新接手
 * - 严格不引用 next/* 或 apps/web
 */

const WORKER_ID = process.env.WORKER_ID ?? `${hostname()}-${process.pid}`;
const POLL_INTERVAL_MS = Number.parseInt(process.env.WORKER_POLL_INTERVAL_MS ?? '3000', 10);
const JOB_TIMEOUT_MINUTES = Number.parseInt(process.env.WORKER_JOB_TIMEOUT_MINUTES ?? '15', 10);

const REGISTRIES: Record<JobDomain, JobHandlerRegistry> = {
  teacher: teacherJobHandlers,
  student: studentJobHandlers,
};

function tableNameFor(domain: JobDomain): string {
  return domain === 'teacher' ? '"education"."teacher_jobs"' : '"education"."student_jobs"';
}

async function claimNextJob(domain: JobDomain, pool: JobPool): Promise<ClaimedJob | null> {
  const pgPool = getPgPool();
  const table = tableNameFor(domain);

  const sql = `
    WITH candidate AS (
      SELECT id
      FROM ${table}
      WHERE pool = $1
        AND (
          status = 'queued'
          OR (status = 'running' AND timeout_at IS NOT NULL AND timeout_at < now())
        )
      ORDER BY created_at ASC
      LIMIT 1
      FOR UPDATE SKIP LOCKED
    )
    UPDATE ${table} j
    SET
      status = 'running',
      worker_id = $2,
      attempts = j.attempts + 1,
      timeout_at = now() + ($3 || ' minutes')::interval,
      updated_at = now()
    FROM candidate
    WHERE j.id = candidate.id
    RETURNING
      j.id,
      j.job_type AS "jobType",
      j.pool,
      j.owner_id AS "ownerId",
      j.course_id AS "courseId",
      j.payload_ids AS "payloadIds",
      j.attempts
  `;

  const result = await pgPool.query(sql, [pool, WORKER_ID, String(JOB_TIMEOUT_MINUTES)]);
  const row = result.rows[0] as ClaimedJob | undefined;
  return row ?? null;
}

async function updateJobProgress(
  domain: JobDomain,
  jobId: string,
  progress: number,
  message?: string,
): Promise<void> {
  const pgPool = getPgPool();
  const table = tableNameFor(domain);
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  await pgPool.query(
    `
      UPDATE ${table}
      SET progress = $2,
          message = COALESCE($3, message),
          timeout_at = now() + ($4 || ' minutes')::interval,
          updated_at = now()
      WHERE id = $1
    `,
    [jobId, clamped, message ?? null, String(JOB_TIMEOUT_MINUTES)],
  );
}

async function completeJob(
  domain: JobDomain,
  jobId: string,
  resultRef: Record<string, unknown> | null,
): Promise<void> {
  const pgPool = getPgPool();
  const table = tableNameFor(domain);
  await pgPool.query(
    `
      UPDATE ${table}
      SET status = 'completed',
          progress = 100,
          message = '任务已完成',
          result_ref = $2::jsonb,
          timeout_at = NULL,
          updated_at = now()
      WHERE id = $1
    `,
    [jobId, JSON.stringify(resultRef ?? {})],
  );
}

async function failJob(domain: JobDomain, jobId: string, errorText: string): Promise<void> {
  const pgPool = getPgPool();
  const table = tableNameFor(domain);
  await pgPool.query(
    `
      UPDATE ${table}
      SET status = 'failed',
          error_text = $2,
          timeout_at = NULL,
          updated_at = now()
      WHERE id = $1
    `,
    [jobId, errorText.slice(0, 2000)],
  );
}

async function runPoolLoop(domain: JobDomain, pool: JobPool, isStopping: () => boolean) {
  while (!isStopping()) {
    try {
      const job = await claimNextJob(domain, pool);
      if (!job) {
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
        continue;
      }

      console.log(`[worker:${WORKER_ID}] claimed ${domain}/${pool} ${job.jobType} (${job.id})`);
      const handler = REGISTRIES[domain][job.jobType];
      if (!handler) {
        await failJob(domain, job.id, `未注册的任务类型: ${job.jobType}`);
        continue;
      }

      try {
        const result = await handler({
          domain,
          workerId: WORKER_ID,
          job,
          updateProgress: (progress, message) =>
            updateJobProgress(domain, job.id, progress, message),
        });
        await completeJob(domain, job.id, result ?? {});
        console.log(`[worker:${WORKER_ID}] completed ${domain}/${pool} ${job.jobType} (${job.id})`);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        await failJob(domain, job.id, message);
        console.error(`[worker:${WORKER_ID}] failed ${domain}/${pool} ${job.jobType} (${job.id}):`, message);
      }
    } catch (err) {
      console.error(`[worker:${WORKER_ID}] poll error (${domain}/${pool}):`, err);
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }
  }
}

async function main() {
  let stopping = false;
  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    console.log(`[worker:${WORKER_ID}] 正在停止…`);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  console.log(`[worker:${WORKER_ID}] 启动完成，轮询 teacher_jobs & student_jobs (fast/heavy)…`);

  try {
    await Promise.all([
      runPoolLoop('teacher', 'fast', () => stopping),
      runPoolLoop('teacher', 'heavy', () => stopping),
      runPoolLoop('student', 'fast', () => stopping),
      runPoolLoop('student', 'heavy', () => stopping),
    ]);
  } finally {
    await closePgPool();
    console.log(`[worker:${WORKER_ID}] 已安全退出。`);
  }
}

main().catch((err) => {
  console.error('[worker] 致命错误：', err);
  process.exit(1);
});
