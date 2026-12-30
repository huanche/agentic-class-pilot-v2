import { z } from 'zod';

/**
 * 后台任务队列通用入参格式
 * 说明：教师端写 teacher_jobs，学生端写 student_jobs，两张表物理隔离，但入参结构保持一致，
 *       方便 apps/worker/src/main.ts 的通用调度壳统一抢占与更新进度。
 */

export const JOB_POOLS = ['fast', 'heavy'] as const;
export type JobPool = (typeof JOB_POOLS)[number];

export const JOB_STATUSES = [
  'pending',
  'running',
  'completed',
  'failed',
  'cancelled',
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const JobInputSchema = z.object({
  jobType: z.string().min(1).max(100),
  pool: z.enum(JOB_POOLS).default('fast'),
  ownerUserId: z.string().uuid(),
  courseId: z.string().uuid().optional(),
  payload: z.record(z.unknown()).default({}),
  maxAttempts: z.number().int().min(1).max(10).default(3),
  idempotencyKey: z.string().min(1).max(160).optional(),
});

export type JobInput = z.infer<typeof JobInputSchema>;

export interface JobProgressUpdate {
  status: JobStatus;
  progress: number; // 0 ~ 100
  message?: string;
  result?: Record<string, unknown>;
  errorMessage?: string;
}
