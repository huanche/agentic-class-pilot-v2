import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { educationSchema } from './_schema';
import { courses, users } from './platform';
import { coursePublications } from './teacher';

/**
 * student 学生专属域（10 张表）
 * 仅学生端业务读写（lesson_knowledge_points 等个别字段供教师只读），
 * 含学生后台任务表、学生 AI 用量表与学生 Agent 记录表。
 */

export const lessonKnowledgePoints = educationSchema.table(
  'lesson_knowledge_points',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    publicationId: varchar('publication_id', { length: 120 })
      .notNull()
      .references(() => coursePublications.id, { onDelete: 'cascade' }),
    kpKey: varchar('kp_key', { length: 120 }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    category: varchar('category', { length: 24 }).notNull(), // memory | concept | design
    rubric: jsonb('rubric').notNull(),
    contentHash: varchar('content_hash', { length: 64 }).notNull(),
    sortOrder: integer('sort_order').notNull(),
  },
  (table) => [
    uniqueIndex('uq_lesson_kp_pub_key').on(table.publicationId, table.kpKey),
    index('idx_lesson_kp_pub_order').on(table.publicationId, table.sortOrder),
  ],
);

export const studentSessions = educationSchema.table(
  'student_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionKey: varchar('session_key', { length: 160 }).notNull().unique(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    publicationId: varchar('publication_id', { length: 120 })
      .notNull()
      .references(() => coursePublications.id, { onDelete: 'restrict' }),
    mode: varchar('mode', { length: 20 }).notNull().default('active'), // active | replay
    phase: varchar('phase', { length: 24 }).notNull().default('watching'), // watching | discussing | completed
    stateVersion: integer('state_version').notNull().default(1),
    snapshot: jsonb('snapshot').notNull().default({}),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_student_sessions_user_course').on(table.userId, table.courseId),
    index('idx_student_sessions_publication').on(table.publicationId),
  ],
);

export const studentCommands = educationSchema.table(
  'student_commands',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => studentSessions.id, { onDelete: 'cascade' }),
    commandId: varchar('command_id', { length: 160 }).notNull(),
    expectedStateVersion: integer('expected_state_version').notNull(),
    status: varchar('status', { length: 24 }).notNull().default('running'), // running | completed | aborted | failed
    abortRequestedAt: timestamp('abort_requested_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
  },
  (table) => [
    uniqueIndex('uq_student_commands_session_cmd').on(table.sessionId, table.commandId),
    index('idx_student_commands_session_status').on(table.sessionId, table.status),
  ],
);

export const studentMessages = educationSchema.table(
  'student_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => studentSessions.id, { onDelete: 'cascade' }),
    seq: integer('seq').notNull(),
    role: varchar('role', { length: 20 }).notNull(), // student | assistant | system
    phase: varchar('phase', { length: 24 }),
    content: text('content').notNull(),
    toolCards: jsonb('tool_cards'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('uq_student_messages_session_seq').on(table.sessionId, table.seq)],
);

export const knowledgeMastery = educationSchema.table(
  'knowledge_mastery',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => studentSessions.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    publicationId: varchar('publication_id', { length: 120 })
      .notNull()
      .references(() => coursePublications.id, { onDelete: 'cascade' }),
    kpKey: varchar('kp_key', { length: 120 }).notNull(),
    stars: integer('stars').notNull().default(0), // 0..4 只升不降
    status: varchar('status', { length: 24 }).notNull().default('partial'), // misconception | partial | verify | mastered
    evidenceQuotes: jsonb('evidence_quotes').notNull().default([]),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_knowledge_mastery_session_kp').on(table.sessionId, table.kpKey),
    index('idx_knowledge_mastery_user_pub').on(table.userId, table.publicationId),
  ],
);

export const learningEvents = educationSchema.table(
  'learning_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => studentSessions.id, { onDelete: 'cascade' }),
    eventType: varchar('event_type', { length: 64 }).notNull(),
    eventId: varchar('event_id', { length: 160 }),
    payload: jsonb('payload').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_learning_events_session_type_id')
      .on(table.sessionId, table.eventType, table.eventId)
      .where(sql`${table.eventId} is not null`),
    index('idx_learning_events_session_created').on(table.sessionId, table.createdAt),
  ],
);

export const studentReports = educationSchema.table(
  'student_reports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => studentSessions.id, { onDelete: 'cascade' }),
    reportKind: varchar('report_kind', { length: 24 }).notNull(), // classroom | after_class
    version: integer('version').notNull().default(1),
    payload: jsonb('payload').notNull(),
    teacherSummary: text('teacher_summary'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_student_reports_session_kind_ver').on(
      table.sessionId,
      table.reportKind,
      table.version,
    ),
    index('idx_student_reports_session_kind').on(table.sessionId, table.reportKind),
  ],
);

export const studentAgentEntries = educationSchema.table(
  'student_agent_entries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    studentSessionId: uuid('student_session_id')
      .notNull()
      .references(() => studentSessions.id, { onDelete: 'cascade' }),
    seq: integer('seq').notNull(),
    parentEntryId: uuid('parent_entry_id'),
    entryType: varchar('entry_type', { length: 32 }).notNull(), // message | tool_call | tool_result
    data: jsonb('data').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_student_agent_entries_session_seq').on(table.studentSessionId, table.seq),
  ],
);

export const studentJobs = educationSchema.table(
  'student_jobs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    jobType: varchar('job_type', { length: 100 }).notNull(), // extract_kp | student_report 等
    pool: varchar('pool', { length: 16 }).notNull().default('fast'), // fast | heavy
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    publicationId: varchar('publication_id', { length: 120 }),
    sessionId: uuid('session_id').references(() => studentSessions.id, { onDelete: 'cascade' }),
    payloadIds: jsonb('payload_ids').notNull().default({}),
    status: varchar('status', { length: 24 }).notNull().default('queued'), // queued | running | completed | failed | cancelled
    progress: integer('progress').notNull().default(0),
    message: text('message'),
    resultRef: jsonb('result_ref'),
    errorText: text('error_text'),
    workerId: varchar('worker_id', { length: 120 }),
    timeoutAt: timestamp('timeout_at', { withTimezone: true }),
    attempts: integer('attempts').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_student_jobs_poll').on(table.status, table.pool, table.createdAt),
  ],
);

export const studentAiUsageLogs = educationSchema.table(
  'student_ai_usage_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    courseId: uuid('course_id').references(() => courses.id, { onDelete: 'set null' }),
    sessionId: uuid('session_id').references(() => studentSessions.id, { onDelete: 'set null' }),
    capability: varchar('capability', { length: 24 }).notNull(), // llm | asr 等
    provider: varchar('provider', { length: 64 }).notNull(),
    model: varchar('model', { length: 120 }).notNull(),
    inputTokens: integer('input_tokens').notNull().default(0),
    outputTokens: integer('output_tokens').notNull().default(0),
    durationMs: integer('duration_ms'),
    status: varchar('status', { length: 24 }).notNull(), // ok | error | rate_limited
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_student_ai_usage_user_created').on(table.userId, table.createdAt),
    index('idx_student_ai_usage_course_created').on(table.courseId, table.createdAt),
  ],
);
