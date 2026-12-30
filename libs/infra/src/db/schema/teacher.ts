import { desc } from 'drizzle-orm';
import {
  type AnyPgColumn,
  bigint,
  boolean,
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

/**
 * teacher 教师专属域（12 张表）
 * 仅教师端业务读写，含教师后台任务表、教师 AI 用量表、教师 Agent 记录表与 media_assets。
 */

export const mediaAssets = educationSchema.table('media_assets', {
  id: uuid('id').defaultRandom().primaryKey(),
  sha256: varchar('sha256', { length: 64 }).notNull().unique(),
  storageKey: text('storage_key').notNull().unique(),
  mimeType: varchar('mime_type', { length: 120 }).notNull(),
  sizeBytes: bigint('size_bytes', { mode: 'number' }).notNull(),
  durationMs: integer('duration_ms'),
  refCount: integer('ref_count').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const courseRoster = educationSchema.table(
  'course_roster',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    studentNo: varchar('student_no', { length: 64 }).notNull(),
    studentName: varchar('student_name', { length: 120 }).notNull(),
    major: varchar('major', { length: 120 }),
    grade: varchar('grade', { length: 32 }),
    gender: varchar('gender', { length: 16 }),
    linkedUserId: uuid('linked_user_id').references(() => users.id, { onDelete: 'set null' }),
    version: integer('version').notNull().default(1),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_course_roster_course_student_no').on(table.courseId, table.studentNo),
    index('idx_course_roster_course_linked_user').on(table.courseId, table.linkedUserId),
  ],
);

export const courseMaterials = educationSchema.table(
  'course_materials',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    assetId: uuid('asset_id')
      .notNull()
      .references(() => mediaAssets.id, { onDelete: 'restrict' }),
    fileName: varchar('file_name', { length: 255 }).notNull(),
    sourceSha256: varchar('source_sha256', { length: 64 }).notNull(),
    parseStatus: varchar('parse_status', { length: 20 }).notNull().default('pending'), // pending | running | ready | failed
    extractedText: text('extracted_text'),
    pageChunks: jsonb('page_chunks'),
    parseError: text('parse_error'),
    historyHashes: jsonb('history_hashes').notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_course_materials_course_status').on(table.courseId, table.parseStatus)],
);

export const courseNodes = educationSchema.table(
  'course_nodes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    parentId: uuid('parent_id').references((): AnyPgColumn => courseNodes.id, {
      onDelete: 'cascade',
    }),
    nodeType: varchar('node_type', { length: 32 }).notNull(), // folder | week | experiment | lesson
    title: varchar('title', { length: 255 }).notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    isPublished: boolean('is_published').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_course_nodes_tree').on(table.courseId, table.parentId, table.sortOrder),
  ],
);

export const courseLessonFiles = educationSchema.table(
  'course_lesson_files',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    nodeId: uuid('node_id')
      .notNull()
      .references(() => courseNodes.id, { onDelete: 'cascade' }),
    fileType: varchar('file_type', { length: 64 }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    content: text('content').notNull().default(''),
    status: varchar('status', { length: 24 }).notNull().default('draft'),
    version: integer('version').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_course_lesson_files_course_node').on(table.courseId, table.nodeId)],
);

export const courseArtifacts = educationSchema.table(
  'course_artifacts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    nodeId: uuid('node_id').references(() => courseNodes.id, { onDelete: 'set null' }),
    artifactType: varchar('artifact_type', { length: 64 }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    markdownContent: text('markdown_content').notNull(),
    htmlPreview: text('html_preview'),
    citations: jsonb('citations').notNull().default([]),
    docxAssetId: uuid('docx_asset_id').references(() => mediaAssets.id, { onDelete: 'set null' }),
    status: varchar('status', { length: 24 }).notNull().default('review'), // review | approved | published
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_course_artifacts_lookup').on(table.courseId, table.nodeId, table.status),
  ],
);

export const classrooms = educationSchema.table(
  'classrooms',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    nodeId: uuid('node_id').references(() => courseNodes.id, { onDelete: 'set null' }),
    title: varchar('title', { length: 255 }).notNull(),
    languageDirective: varchar('language_directive', { length: 32 }).notNull().default('zh-CN'),
    targetDurationMin: integer('target_duration_min').notNull().default(28),
    outline: jsonb('outline').notNull().default({}),
    scenes: jsonb('scenes').notNull().default([]),
    videoAssetId: uuid('video_asset_id').references(() => mediaAssets.id, { onDelete: 'set null' }),
    revision: integer('revision').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_classrooms_course_node').on(table.courseId, table.nodeId)],
);

export const coursePublications = educationSchema.table(
  'course_publications',
  {
    id: varchar('id', { length: 120 }).primaryKey(), // 不可变业务 ID，如 CLS-...
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    nodeId: uuid('node_id')
      .notNull()
      .references(() => courseNodes.id, { onDelete: 'restrict' }),
    classroomId: uuid('classroom_id')
      .notNull()
      .references(() => classrooms.id, { onDelete: 'restrict' }),
    publisherId: uuid('publisher_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    version: integer('version').notNull(),
    snapshotScenes: jsonb('snapshot_scenes').notNull(),
    knowledgePackage: jsonb('knowledge_package').notNull().default({}),
    publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_course_publications_node_version').on(table.nodeId, table.version),
    index('idx_course_publications_course_published').on(table.courseId, desc(table.publishedAt)),
  ],
);

export const teacherAgentSessions = educationSchema.table(
  'teacher_agent_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    profile: varchar('profile', { length: 64 }).notNull(), // workspace_planner | classroom_director
    status: varchar('status', { length: 24 }).notNull().default('idle'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_teacher_agent_sessions_user_course').on(table.userId, table.courseId)],
);

export const teacherAgentEntries = educationSchema.table(
  'teacher_agent_entries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    agentSessionId: uuid('agent_session_id')
      .notNull()
      .references(() => teacherAgentSessions.id, { onDelete: 'cascade' }),
    seq: integer('seq').notNull(),
    parentEntryId: uuid('parent_entry_id'),
    entryType: varchar('entry_type', { length: 32 }).notNull(), // message | tool_call | tool_result
    data: jsonb('data').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('uq_teacher_agent_entries_session_seq').on(table.agentSessionId, table.seq)],
);

export const teacherJobs = educationSchema.table(
  'teacher_jobs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    jobType: varchar('job_type', { length: 100 }).notNull(),
    pool: varchar('pool', { length: 16 }).notNull().default('fast'), // fast | heavy
    strandKey: varchar('strand_key', { length: 160 }),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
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
    index('idx_teacher_jobs_poll').on(table.status, table.pool, table.createdAt),
  ],
);

export const teacherAiUsageLogs = educationSchema.table(
  'teacher_ai_usage_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    courseId: uuid('course_id').references(() => courses.id, { onDelete: 'set null' }),
    capability: varchar('capability', { length: 24 }).notNull(), // llm | tts | asr | image
    provider: varchar('provider', { length: 64 }).notNull(),
    model: varchar('model', { length: 120 }).notNull(),
    inputTokens: integer('input_tokens').notNull().default(0),
    outputTokens: integer('output_tokens').notNull().default(0),
    audioChars: integer('audio_chars').notNull().default(0),
    durationMs: integer('duration_ms'),
    status: varchar('status', { length: 24 }).notNull(), // ok | error | rate_limited
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_teacher_ai_usage_user_created').on(table.userId, table.createdAt),
    index('idx_teacher_ai_usage_course_created').on(table.courseId, table.createdAt),
  ],
);
