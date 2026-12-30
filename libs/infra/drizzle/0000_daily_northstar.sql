CREATE SCHEMA "education";
--> statement-breakpoint
CREATE TABLE "education"."browser_sessions" (
	"token_hash" varchar(64) PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."courses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"enroll_code" varchar(16),
	"status" varchar(20) DEFAULT 'draft' NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "courses_enroll_code_unique" UNIQUE("enroll_code")
);
--> statement-breakpoint
CREATE TABLE "education"."email_verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"purpose" varchar(32) NOT NULL,
	"code_hash" varchar(128) NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."enrollments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"student_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"hashed_password" text NOT NULL,
	"full_name" varchar(120),
	"role" varchar(20) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "education"."classrooms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"node_id" uuid,
	"title" varchar(255) NOT NULL,
	"language_directive" varchar(32) DEFAULT 'zh-CN' NOT NULL,
	"target_duration_min" integer DEFAULT 28 NOT NULL,
	"outline" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"scenes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"video_asset_id" uuid,
	"revision" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."course_artifacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"node_id" uuid,
	"artifact_type" varchar(64) NOT NULL,
	"title" varchar(255) NOT NULL,
	"markdown_content" text NOT NULL,
	"html_preview" text,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"docx_asset_id" uuid,
	"status" varchar(24) DEFAULT 'review' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."course_lesson_files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"node_id" uuid NOT NULL,
	"file_type" varchar(64) NOT NULL,
	"title" varchar(255) NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"status" varchar(24) DEFAULT 'draft' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."course_materials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"asset_id" uuid NOT NULL,
	"file_name" varchar(255) NOT NULL,
	"source_sha256" varchar(64) NOT NULL,
	"parse_status" varchar(20) DEFAULT 'pending' NOT NULL,
	"extracted_text" text,
	"page_chunks" jsonb,
	"parse_error" text,
	"history_hashes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."course_nodes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"parent_id" uuid,
	"node_type" varchar(32) NOT NULL,
	"title" varchar(255) NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."course_publications" (
	"id" varchar(120) PRIMARY KEY NOT NULL,
	"course_id" uuid NOT NULL,
	"node_id" uuid NOT NULL,
	"classroom_id" uuid NOT NULL,
	"publisher_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"snapshot_scenes" jsonb NOT NULL,
	"knowledge_package" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."course_roster" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"student_no" varchar(64) NOT NULL,
	"student_name" varchar(120) NOT NULL,
	"major" varchar(120),
	"grade" varchar(32),
	"gender" varchar(16),
	"linked_user_id" uuid,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."media_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sha256" varchar(64) NOT NULL,
	"storage_key" text NOT NULL,
	"mime_type" varchar(120) NOT NULL,
	"size_bytes" bigint NOT NULL,
	"duration_ms" integer,
	"ref_count" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_assets_sha256_unique" UNIQUE("sha256"),
	CONSTRAINT "media_assets_storage_key_unique" UNIQUE("storage_key")
);
--> statement-breakpoint
CREATE TABLE "education"."teacher_agent_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_session_id" uuid NOT NULL,
	"seq" integer NOT NULL,
	"parent_entry_id" uuid,
	"entry_type" varchar(32) NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."teacher_agent_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"course_id" uuid NOT NULL,
	"profile" varchar(64) NOT NULL,
	"status" varchar(24) DEFAULT 'idle' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."teacher_ai_usage_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"course_id" uuid,
	"capability" varchar(24) NOT NULL,
	"provider" varchar(64) NOT NULL,
	"model" varchar(120) NOT NULL,
	"input_tokens" integer DEFAULT 0 NOT NULL,
	"output_tokens" integer DEFAULT 0 NOT NULL,
	"audio_chars" integer DEFAULT 0 NOT NULL,
	"duration_ms" integer,
	"status" varchar(24) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."teacher_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_type" varchar(100) NOT NULL,
	"pool" varchar(16) DEFAULT 'fast' NOT NULL,
	"strand_key" varchar(160),
	"owner_id" uuid NOT NULL,
	"course_id" uuid NOT NULL,
	"payload_ids" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" varchar(24) DEFAULT 'queued' NOT NULL,
	"progress" integer DEFAULT 0 NOT NULL,
	"message" text,
	"result_ref" jsonb,
	"error_text" text,
	"worker_id" varchar(120),
	"timeout_at" timestamp with time zone,
	"attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."knowledge_mastery" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"publication_id" varchar(120) NOT NULL,
	"kp_key" varchar(120) NOT NULL,
	"stars" integer DEFAULT 0 NOT NULL,
	"status" varchar(24) DEFAULT 'partial' NOT NULL,
	"evidence_quotes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."learning_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"event_type" varchar(64) NOT NULL,
	"event_id" varchar(160),
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."lesson_knowledge_points" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"publication_id" varchar(120) NOT NULL,
	"kp_key" varchar(120) NOT NULL,
	"title" varchar(255) NOT NULL,
	"category" varchar(24) NOT NULL,
	"rubric" jsonb NOT NULL,
	"content_hash" varchar(64) NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."student_agent_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_session_id" uuid NOT NULL,
	"seq" integer NOT NULL,
	"parent_entry_id" uuid,
	"entry_type" varchar(32) NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."student_ai_usage_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"course_id" uuid,
	"session_id" uuid,
	"capability" varchar(24) NOT NULL,
	"provider" varchar(64) NOT NULL,
	"model" varchar(120) NOT NULL,
	"input_tokens" integer DEFAULT 0 NOT NULL,
	"output_tokens" integer DEFAULT 0 NOT NULL,
	"duration_ms" integer,
	"status" varchar(24) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."student_commands" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"command_id" varchar(160) NOT NULL,
	"expected_state_version" integer NOT NULL,
	"status" varchar(24) DEFAULT 'running' NOT NULL,
	"abort_requested_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "education"."student_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_type" varchar(100) NOT NULL,
	"pool" varchar(16) DEFAULT 'fast' NOT NULL,
	"owner_id" uuid NOT NULL,
	"course_id" uuid NOT NULL,
	"publication_id" varchar(120),
	"session_id" uuid,
	"payload_ids" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" varchar(24) DEFAULT 'queued' NOT NULL,
	"progress" integer DEFAULT 0 NOT NULL,
	"message" text,
	"result_ref" jsonb,
	"error_text" text,
	"worker_id" varchar(120),
	"timeout_at" timestamp with time zone,
	"attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."student_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"seq" integer NOT NULL,
	"role" varchar(20) NOT NULL,
	"phase" varchar(24),
	"content" text NOT NULL,
	"tool_cards" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."student_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"report_kind" varchar(24) NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"payload" jsonb NOT NULL,
	"teacher_summary" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education"."student_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_key" varchar(160) NOT NULL,
	"user_id" uuid NOT NULL,
	"course_id" uuid NOT NULL,
	"publication_id" varchar(120) NOT NULL,
	"mode" varchar(20) DEFAULT 'active' NOT NULL,
	"phase" varchar(24) DEFAULT 'watching' NOT NULL,
	"state_version" integer DEFAULT 1 NOT NULL,
	"snapshot" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_sessions_session_key_unique" UNIQUE("session_key")
);
--> statement-breakpoint
ALTER TABLE "education"."browser_sessions" ADD CONSTRAINT "browser_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "education"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."courses" ADD CONSTRAINT "courses_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "education"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."enrollments" ADD CONSTRAINT "enrollments_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."enrollments" ADD CONSTRAINT "enrollments_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "education"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."classrooms" ADD CONSTRAINT "classrooms_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."classrooms" ADD CONSTRAINT "classrooms_node_id_course_nodes_id_fk" FOREIGN KEY ("node_id") REFERENCES "education"."course_nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."classrooms" ADD CONSTRAINT "classrooms_video_asset_id_media_assets_id_fk" FOREIGN KEY ("video_asset_id") REFERENCES "education"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_artifacts" ADD CONSTRAINT "course_artifacts_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_artifacts" ADD CONSTRAINT "course_artifacts_node_id_course_nodes_id_fk" FOREIGN KEY ("node_id") REFERENCES "education"."course_nodes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_artifacts" ADD CONSTRAINT "course_artifacts_docx_asset_id_media_assets_id_fk" FOREIGN KEY ("docx_asset_id") REFERENCES "education"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_lesson_files" ADD CONSTRAINT "course_lesson_files_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_lesson_files" ADD CONSTRAINT "course_lesson_files_node_id_course_nodes_id_fk" FOREIGN KEY ("node_id") REFERENCES "education"."course_nodes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_materials" ADD CONSTRAINT "course_materials_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_materials" ADD CONSTRAINT "course_materials_asset_id_media_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "education"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_nodes" ADD CONSTRAINT "course_nodes_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_nodes" ADD CONSTRAINT "course_nodes_parent_id_course_nodes_id_fk" FOREIGN KEY ("parent_id") REFERENCES "education"."course_nodes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_publications" ADD CONSTRAINT "course_publications_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_publications" ADD CONSTRAINT "course_publications_node_id_course_nodes_id_fk" FOREIGN KEY ("node_id") REFERENCES "education"."course_nodes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_publications" ADD CONSTRAINT "course_publications_classroom_id_classrooms_id_fk" FOREIGN KEY ("classroom_id") REFERENCES "education"."classrooms"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_publications" ADD CONSTRAINT "course_publications_publisher_id_users_id_fk" FOREIGN KEY ("publisher_id") REFERENCES "education"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_roster" ADD CONSTRAINT "course_roster_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."course_roster" ADD CONSTRAINT "course_roster_linked_user_id_users_id_fk" FOREIGN KEY ("linked_user_id") REFERENCES "education"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."teacher_agent_entries" ADD CONSTRAINT "teacher_agent_entries_agent_session_id_teacher_agent_sessions_id_fk" FOREIGN KEY ("agent_session_id") REFERENCES "education"."teacher_agent_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."teacher_agent_sessions" ADD CONSTRAINT "teacher_agent_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "education"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."teacher_agent_sessions" ADD CONSTRAINT "teacher_agent_sessions_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."teacher_ai_usage_logs" ADD CONSTRAINT "teacher_ai_usage_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "education"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."teacher_ai_usage_logs" ADD CONSTRAINT "teacher_ai_usage_logs_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."teacher_jobs" ADD CONSTRAINT "teacher_jobs_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "education"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."teacher_jobs" ADD CONSTRAINT "teacher_jobs_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."knowledge_mastery" ADD CONSTRAINT "knowledge_mastery_session_id_student_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "education"."student_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."knowledge_mastery" ADD CONSTRAINT "knowledge_mastery_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "education"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."knowledge_mastery" ADD CONSTRAINT "knowledge_mastery_publication_id_course_publications_id_fk" FOREIGN KEY ("publication_id") REFERENCES "education"."course_publications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."learning_events" ADD CONSTRAINT "learning_events_session_id_student_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "education"."student_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."lesson_knowledge_points" ADD CONSTRAINT "lesson_knowledge_points_publication_id_course_publications_id_fk" FOREIGN KEY ("publication_id") REFERENCES "education"."course_publications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_agent_entries" ADD CONSTRAINT "student_agent_entries_student_session_id_student_sessions_id_fk" FOREIGN KEY ("student_session_id") REFERENCES "education"."student_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_ai_usage_logs" ADD CONSTRAINT "student_ai_usage_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "education"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_ai_usage_logs" ADD CONSTRAINT "student_ai_usage_logs_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_ai_usage_logs" ADD CONSTRAINT "student_ai_usage_logs_session_id_student_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "education"."student_sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_commands" ADD CONSTRAINT "student_commands_session_id_student_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "education"."student_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_jobs" ADD CONSTRAINT "student_jobs_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "education"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_jobs" ADD CONSTRAINT "student_jobs_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_jobs" ADD CONSTRAINT "student_jobs_session_id_student_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "education"."student_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_messages" ADD CONSTRAINT "student_messages_session_id_student_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "education"."student_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_reports" ADD CONSTRAINT "student_reports_session_id_student_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "education"."student_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_sessions" ADD CONSTRAINT "student_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "education"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_sessions" ADD CONSTRAINT "student_sessions_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "education"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "education"."student_sessions" ADD CONSTRAINT "student_sessions_publication_id_course_publications_id_fk" FOREIGN KEY ("publication_id") REFERENCES "education"."course_publications"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_browser_sessions_user_expires" ON "education"."browser_sessions" USING btree ("user_id","expires_at");--> statement-breakpoint
CREATE INDEX "idx_courses_owner_status" ON "education"."courses" USING btree ("owner_id","status");--> statement-breakpoint
CREATE INDEX "idx_email_verifications_lookup" ON "education"."email_verifications" USING btree ("email","purpose","expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_enrollments_course_student" ON "education"."enrollments" USING btree ("course_id","student_id");--> statement-breakpoint
CREATE INDEX "idx_enrollments_student" ON "education"."enrollments" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX "idx_users_role_active" ON "education"."users" USING btree ("role","is_active");--> statement-breakpoint
CREATE INDEX "idx_classrooms_course_node" ON "education"."classrooms" USING btree ("course_id","node_id");--> statement-breakpoint
CREATE INDEX "idx_course_artifacts_lookup" ON "education"."course_artifacts" USING btree ("course_id","node_id","status");--> statement-breakpoint
CREATE INDEX "idx_course_lesson_files_course_node" ON "education"."course_lesson_files" USING btree ("course_id","node_id");--> statement-breakpoint
CREATE INDEX "idx_course_materials_course_status" ON "education"."course_materials" USING btree ("course_id","parse_status");--> statement-breakpoint
CREATE INDEX "idx_course_nodes_tree" ON "education"."course_nodes" USING btree ("course_id","parent_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_course_publications_node_version" ON "education"."course_publications" USING btree ("node_id","version");--> statement-breakpoint
CREATE INDEX "idx_course_publications_course_published" ON "education"."course_publications" USING btree ("course_id","published_at" desc);--> statement-breakpoint
CREATE UNIQUE INDEX "uq_course_roster_course_student_no" ON "education"."course_roster" USING btree ("course_id","student_no");--> statement-breakpoint
CREATE INDEX "idx_course_roster_course_linked_user" ON "education"."course_roster" USING btree ("course_id","linked_user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_teacher_agent_entries_session_seq" ON "education"."teacher_agent_entries" USING btree ("agent_session_id","seq");--> statement-breakpoint
CREATE INDEX "idx_teacher_agent_sessions_user_course" ON "education"."teacher_agent_sessions" USING btree ("user_id","course_id");--> statement-breakpoint
CREATE INDEX "idx_teacher_ai_usage_user_created" ON "education"."teacher_ai_usage_logs" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_teacher_ai_usage_course_created" ON "education"."teacher_ai_usage_logs" USING btree ("course_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_teacher_jobs_poll" ON "education"."teacher_jobs" USING btree ("status","pool","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_knowledge_mastery_session_kp" ON "education"."knowledge_mastery" USING btree ("session_id","kp_key");--> statement-breakpoint
CREATE INDEX "idx_knowledge_mastery_user_pub" ON "education"."knowledge_mastery" USING btree ("user_id","publication_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_learning_events_session_type_id" ON "education"."learning_events" USING btree ("session_id","event_type","event_id") WHERE "education"."learning_events"."event_id" is not null;--> statement-breakpoint
CREATE INDEX "idx_learning_events_session_created" ON "education"."learning_events" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_lesson_kp_pub_key" ON "education"."lesson_knowledge_points" USING btree ("publication_id","kp_key");--> statement-breakpoint
CREATE INDEX "idx_lesson_kp_pub_order" ON "education"."lesson_knowledge_points" USING btree ("publication_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_student_agent_entries_session_seq" ON "education"."student_agent_entries" USING btree ("student_session_id","seq");--> statement-breakpoint
CREATE INDEX "idx_student_ai_usage_user_created" ON "education"."student_ai_usage_logs" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_student_ai_usage_course_created" ON "education"."student_ai_usage_logs" USING btree ("course_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_student_commands_session_cmd" ON "education"."student_commands" USING btree ("session_id","command_id");--> statement-breakpoint
CREATE INDEX "idx_student_commands_session_status" ON "education"."student_commands" USING btree ("session_id","status");--> statement-breakpoint
CREATE INDEX "idx_student_jobs_poll" ON "education"."student_jobs" USING btree ("status","pool","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_student_messages_session_seq" ON "education"."student_messages" USING btree ("session_id","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_student_reports_session_kind_ver" ON "education"."student_reports" USING btree ("session_id","report_kind","version");--> statement-breakpoint
CREATE INDEX "idx_student_reports_session_kind" ON "education"."student_reports" USING btree ("session_id","report_kind");--> statement-breakpoint
CREATE INDEX "idx_student_sessions_user_course" ON "education"."student_sessions" USING btree ("user_id","course_id");--> statement-breakpoint
CREATE INDEX "idx_student_sessions_publication" ON "education"."student_sessions" USING btree ("publication_id");