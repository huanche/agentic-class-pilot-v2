import type { JobPool } from '@acp/contracts/jobs';

export type JobDomain = 'teacher' | 'student';

export interface ClaimedJob {
  id: string;
  jobType: string;
  pool: JobPool;
  ownerId: string;
  courseId: string;
  payloadIds: Record<string, unknown>;
  attempts: number;
}

export interface JobContext {
  domain: JobDomain;
  workerId: string;
  job: ClaimedJob;
  updateProgress: (progress: number, message?: string) => Promise<void>;
}

export type JobHandler = (ctx: JobContext) => Promise<Record<string, unknown> | void>;
export type JobHandlerRegistry = Record<string, JobHandler>;
