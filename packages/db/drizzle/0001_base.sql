CREATE SCHEMA "auth";
--> statement-breakpoint
CREATE SCHEMA "authz";
--> statement-breakpoint
CREATE SCHEMA "chats";
--> statement-breakpoint
CREATE SCHEMA "ingest";
--> statement-breakpoint
CREATE TYPE "public"."agent_session_kind" AS ENUM('dm', 'thread', 'main', 'task');--> statement-breakpoint
CREATE TYPE "public"."agent_task_role" AS ENUM('writer', 'reviewer');--> statement-breakpoint
CREATE TYPE "public"."agent_task_status" AS ENUM('queued', 'running', 'done', 'failed', 'stopped');--> statement-breakpoint
CREATE TYPE "public"."agent_turn_reason" AS ENUM('direct_message', 'mention', 'thread_reply', 'channel_message', 'task_start', 'task_update', 'routine');--> statement-breakpoint
CREATE TYPE "public"."agent_turn_status" AS ENUM('running', 'completed', 'failed', 'interrupted', 'queued');--> statement-breakpoint
CREATE TYPE "auth"."task_tracker" AS ENUM('dolphin', 'linear');--> statement-breakpoint
CREATE TYPE "public"."channel_broadcast" AS ENUM('here', 'channel', 'everyone');--> statement-breakpoint
CREATE TYPE "public"."channel_kind" AS ENUM('channel', 'dm');--> statement-breakpoint
CREATE TYPE "public"."channel_member_role" AS ENUM('member', 'admin');--> statement-breakpoint
CREATE TYPE "public"."channel_message_subtype" AS ENUM('channel_join', 'channel_leave');--> statement-breakpoint
CREATE TYPE "public"."channel_notify" AS ENUM('all', 'mentions', 'none');--> statement-breakpoint
CREATE TYPE "public"."channel_visibility" AS ENUM('public', 'private');--> statement-breakpoint
CREATE TYPE "public"."dock_bounce" AS ENUM('off', 'once', 'until_focused');--> statement-breakpoint
CREATE TYPE "chats"."agent_kind" AS ENUM('personal', 'group', 'custom', 'added');--> statement-breakpoint
CREATE TYPE "chats"."agent_status" AS ENUM('stopped', 'waking', 'idle', 'running');--> statement-breakpoint
CREATE TYPE "chats"."group_kind" AS ENUM('direct', 'group');--> statement-breakpoint
CREATE TYPE "chats"."member_role" AS ENUM('owner', 'member');--> statement-breakpoint
CREATE TYPE "chats"."question_kind" AS ENUM('select', 'confirm', 'input', 'form');--> statement-breakpoint
CREATE TYPE "chats"."question_status" AS ENUM('open', 'answered', 'cancelled', 'expired');--> statement-breakpoint
CREATE TYPE "chats"."task_note_kind" AS ENUM('created', 'assigned', 'scheduled', 'started', 'progress', 'comment', 'status', 'done', 'reopened', 'reminded', 'edited', 'failed');--> statement-breakpoint
CREATE TYPE "chats"."turn_status" AS ENUM('queued', 'running', 'ended');--> statement-breakpoint
CREATE TYPE "public"."handle_owner_type" AS ENUM('user', 'organization', 'reserved');--> statement-breakpoint
CREATE TYPE "public"."leaderboard_visibility" AS ENUM('public', 'hidden');--> statement-breakpoint
CREATE TYPE "public"."actor_kind" AS ENUM('user', 'system');--> statement-breakpoint
CREATE TYPE "public"."agent_credential_kind" AS ENUM('subscription', 'api_key');--> statement-breakpoint
CREATE TYPE "public"."attachment_parent_kind" AS ENUM('page_version', 'issue', 'doc', 'chat_session', 'comment', 'page', 'cloud_workspace', 'task_comment', 'project_description', 'channel_message', 'chats_message');--> statement-breakpoint
CREATE TYPE "public"."automation_prompt_source" AS ENUM('human', 'agent', 'restore');--> statement-breakpoint
CREATE TYPE "public"."automation_run_error_code" AS ENUM('no_instructions', 'host_offline', 'agent_not_found', 'workspace_not_found', 'cloud_not_ready', 'cloud_access_denied', 'cloud_environment_unusable', 'cloud_usage_limit_reached', 'host_timeout');--> statement-breakpoint
CREATE TYPE "public"."automation_run_status" AS ENUM('dispatching', 'dispatched', 'skipped_offline', 'dispatch_failed', 'debounced', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."automation_session_kind" AS ENUM('chat', 'terminal');--> statement-breakpoint
CREATE TYPE "public"."automation_trigger_kind" AS ENUM('schedule', 'webhook', 'github', 'slack', 'linear', 'sentry', 'microsoft_teams', 'google_calendar', 'gmail', 'notion');--> statement-breakpoint
CREATE TYPE "public"."cloud_usage_feature" AS ENUM('box_gb_minutes', 'active_cpu_minutes');--> statement-breakpoint
CREATE TYPE "public"."cloud_workspace_activity_event" AS ENUM('created', 'archived', 'unarchived', 'joined', 'description_edited', 'run_finished', 'run_failed', 'shared', 'unshared');--> statement-breakpoint
CREATE TYPE "public"."cloud_workspace_boot_end_reason" AS ENUM('idle', 'user', 'usage_limit', 'archived', 'restarted', 'failed', 'released', 'crashed', 'session_limit', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."cloud_workspace_boot_origin" AS ENUM('create', 'wake', 'adopt');--> statement-breakpoint
CREATE TYPE "public"."cloud_workspace_failure_reason" AS ENUM('usage_limit', 'needs_paid_plan', 'host_not_ready', 'create_failed', 'queue_failed', 'sandbox_gone', 'snapshot_expired');--> statement-breakpoint
CREATE TYPE "public"."cloud_workspace_status" AS ENUM('provisioning', 'ready', 'failed', 'deleted', 'awake', 'asleep', 'archived');--> statement-breakpoint
CREATE TYPE "public"."cloud_workspace_visibility" AS ENUM('just_me', 'org');--> statement-breakpoint
CREATE TYPE "public"."command_status" AS ENUM('pending', 'completed', 'failed', 'timeout');--> statement-breakpoint
CREATE TYPE "public"."desktop_notice_cta_action" AS ENUM('install-update', 'open-url');--> statement-breakpoint
CREATE TYPE "public"."desktop_notice_severity" AS ENUM('info', 'warning', 'blocking');--> statement-breakpoint
CREATE TYPE "public"."desktop_notice_trigger" AS ENUM('immediate', 'pre-update', 'post-update');--> statement-breakpoint
CREATE TYPE "public"."environment_build_kind" AS ENUM('incremental', 'fresh');--> statement-breakpoint
CREATE TYPE "public"."environment_build_status" AS ENUM('running', 'succeeded', 'failed');--> statement-breakpoint
CREATE TYPE "public"."environment_build_trigger" AS ENUM('manual', 'daily', 'promote', 'release');--> statement-breakpoint
CREATE TYPE "public"."environment_scope" AS ENUM('organization', 'personal');--> statement-breakpoint
CREATE TYPE "public"."environment_source_kind" AS ENUM('image', 'fork');--> statement-breakpoint
CREATE TYPE "public"."file_status" AS ENUM('pending', 'ready');--> statement-breakpoint
CREATE TYPE "public"."integration_provider" AS ENUM('linear', 'github', 'slack', 'sentry', 'microsoft_teams', 'google', 'notion');--> statement-breakpoint
CREATE TYPE "public"."page_comment_anchor_kind" AS ENUM('element', 'text', 'page');--> statement-breakpoint
CREATE TYPE "public"."page_comment_author_kind" AS ENUM('human', 'agent');--> statement-breakpoint
CREATE TYPE "public"."page_comment_intent" AS ENUM('delete', 'approve');--> statement-breakpoint
CREATE TYPE "public"."page_report_status" AS ENUM('open', 'upheld', 'dismissed');--> statement-breakpoint
CREATE TYPE "public"."page_share_role" AS ENUM('view', 'comment', 'edit');--> statement-breakpoint
CREATE TYPE "public"."page_visibility" AS ENUM('just_me', 'org', 'everyone');--> statement-breakpoint
CREATE TYPE "public"."suggestion_entity" AS ENUM('cloud_workspace', 'task', 'task_project', 'task_label', 'pull_request');--> statement-breakpoint
CREATE TYPE "public"."suggestion_kind" AS ENUM('set_field', 'rewrite', 'relate', 'link_task', 'add_link', 'create_task');--> statement-breakpoint
CREATE TYPE "public"."suggestion_status" AS ENUM('pending', 'accepted', 'dismissed', 'stale', 'superseded');--> statement-breakpoint
CREATE TYPE "public"."task_priority" AS ENUM('urgent', 'high', 'medium', 'low', 'none');--> statement-breakpoint
CREATE TYPE "public"."task_project_state" AS ENUM('planned', 'started', 'paused', 'completed', 'canceled');--> statement-breakpoint
CREATE TYPE "public"."task_status" AS ENUM('backlog', 'todo', 'planning', 'working', 'needs-feedback', 'ready-to-merge', 'completed', 'canceled');--> statement-breakpoint
CREATE TYPE "public"."v2_client_type" AS ENUM('desktop', 'mobile', 'web');--> statement-breakpoint
CREATE TYPE "public"."v2_users_host_role" AS ENUM('owner', 'member');--> statement-breakpoint
CREATE TYPE "public"."v2_workspace_type" AS ENUM('main', 'worktree');--> statement-breakpoint
CREATE TYPE "public"."workspace_type" AS ENUM('local', 'cloud');--> statement-breakpoint
CREATE TABLE "actors" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid,
	"agent_id" uuid,
	CONSTRAINT "actors_user_id_unique" UNIQUE("user_id"),
	CONSTRAINT "actors_agent_id_unique" UNIQUE("agent_id"),
	CONSTRAINT "actors_one_kind" CHECK (("actors"."user_id" IS NULL) <> ("actors"."agent_id" IS NULL)),
	CONSTRAINT "actors_id_matches" CHECK ("actors"."id" = coalesce("actors"."user_id", "actors"."agent_id"))
);
--> statement-breakpoint
CREATE TABLE "agent_memories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"agent_id" uuid NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_routines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"agent_id" uuid NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"channel_id" uuid NOT NULL,
	"thread_root_id" uuid,
	"title" text NOT NULL,
	"prompt" text NOT NULL,
	"schedule" jsonb,
	"triggers" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"next_run_at" timestamp with time zone,
	"last_run_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"agent_id" uuid NOT NULL,
	"kind" "agent_session_kind" NOT NULL,
	"channel_id" uuid,
	"thread_root_id" uuid,
	"user_id" uuid,
	"cloud_workspace_id" uuid,
	"parent_session_id" uuid,
	"task_id" uuid,
	"role" "agent_task_role",
	"task_status" "agent_task_status",
	"instructions" text,
	"environment_id" uuid,
	"requested_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_activity_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_turns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"agent_id" uuid NOT NULL,
	"session_id" uuid NOT NULL,
	"status" "agent_turn_status" DEFAULT 'running' NOT NULL,
	"reason" "agent_turn_reason" NOT NULL,
	"acting_user_id" uuid,
	"trigger_message_id" uuid,
	"routine_id" uuid,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"prompt_id" text,
	"prompt" text,
	"steer_prompt_ids" text[] DEFAULT '{}' NOT NULL,
	"settled_at" timestamp with time zone,
	"reply" text,
	"tool_calls" jsonb,
	"input_tokens" integer,
	"output_tokens" integer,
	"cost_micros_usd" bigint,
	"error_code" text,
	"attempts" integer DEFAULT 1 NOT NULL,
	"last_attempt_error" text
);
--> statement-breakpoint
CREATE TABLE "agents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"avatar" jsonb DEFAULT '{"shape":"pebble","eyes":"dots","color":"#7aa7ff"}'::jsonb NOT NULL,
	"instructions" text,
	"main_session_id" uuid,
	"default_environment_id" uuid,
	"paused_at" timestamp with time zone,
	"created_by_user_id" uuid,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth"."accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth"."apikeys" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"config_id" text DEFAULT 'default' NOT NULL,
	"name" text,
	"start" text,
	"reference_id" text NOT NULL,
	"prefix" text,
	"key" text NOT NULL,
	"refill_interval" integer,
	"refill_amount" integer,
	"last_refill_at" timestamp,
	"enabled" boolean DEFAULT true,
	"rate_limit_enabled" boolean DEFAULT true,
	"rate_limit_time_window" integer DEFAULT 86400000,
	"rate_limit_max" integer DEFAULT 10,
	"request_count" integer DEFAULT 0,
	"remaining" integer,
	"last_request" timestamp,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"permissions" text,
	"metadata" text,
	"organization_id" uuid GENERATED ALWAYS AS (CASE
				WHEN metadata IS NULL OR metadata = '' THEN NULL
				WHEN NOT (metadata IS JSON OBJECT) THEN NULL
				WHEN (metadata::jsonb->>'organizationId') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
					THEN (metadata::jsonb->>'organizationId')::uuid
				ELSE NULL
			END) STORED
);
--> statement-breakpoint
CREATE TABLE "auth"."device_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"device_code" text NOT NULL,
	"user_code" text NOT NULL,
	"user_id" text,
	"expires_at" timestamp NOT NULL,
	"status" text NOT NULL,
	"last_polled_at" timestamp,
	"polling_interval" integer,
	"client_id" text,
	"scope" text
);
--> statement-breakpoint
CREATE TABLE "auth"."invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"email" text NOT NULL,
	"role" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"inviter_id" uuid NOT NULL,
	"team_id" uuid
);
--> statement-breakpoint
CREATE TABLE "auth"."jwkss" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"public_key" text NOT NULL,
	"private_key" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "auth"."members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth"."oauth_access_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"token" text,
	"client_id" text NOT NULL,
	"session_id" uuid,
	"user_id" uuid,
	"reference_id" text,
	"refresh_id" uuid,
	"expires_at" timestamp,
	"created_at" timestamp,
	"scopes" text[] NOT NULL,
	CONSTRAINT "oauth_access_tokens_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "auth"."oauth_clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" text NOT NULL,
	"client_secret" text,
	"disabled" boolean DEFAULT false,
	"skip_consent" boolean,
	"enable_end_session" boolean,
	"scopes" text[],
	"user_id" uuid,
	"created_at" timestamp,
	"updated_at" timestamp,
	"name" text,
	"uri" text,
	"icon" text,
	"contacts" text[],
	"tos" text,
	"policy" text,
	"software_id" text,
	"software_version" text,
	"software_statement" text,
	"redirect_uris" text[] NOT NULL,
	"post_logout_redirect_uris" text[],
	"token_endpoint_auth_method" text,
	"grant_types" text[],
	"response_types" text[],
	"public" boolean,
	"type" text,
	"require_pkce" boolean,
	"subject_type" text,
	"reference_id" text,
	"metadata" jsonb,
	CONSTRAINT "oauth_clients_client_id_unique" UNIQUE("client_id")
);
--> statement-breakpoint
CREATE TABLE "auth"."oauth_consents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" text NOT NULL,
	"user_id" uuid,
	"reference_id" text,
	"scopes" text[] NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "auth"."oauth_refresh_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"token" text NOT NULL,
	"client_id" text NOT NULL,
	"session_id" uuid,
	"user_id" uuid NOT NULL,
	"reference_id" text,
	"expires_at" timestamp,
	"created_at" timestamp,
	"revoked" timestamp,
	"auth_time" timestamp,
	"scopes" text[] NOT NULL,
	CONSTRAINT "oauth_refresh_tokens_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "auth"."organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"logo" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"metadata" text,
	"stripe_customer_id" text,
	"allowed_domains" text[] DEFAULT '{}' NOT NULL,
	"task_tracker" "auth"."task_tracker" DEFAULT 'dolphin' NOT NULL,
	CONSTRAINT "organizations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "auth"."sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" uuid NOT NULL,
	"active_organization_id" uuid,
	"active_team_id" uuid,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "auth"."team_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"team_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"organization_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "auth"."teams" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"organization_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "auth"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"organization_ids" uuid[] DEFAULT '{}' NOT NULL,
	"last_active_organization_id" uuid,
	"onboarded_at" timestamp,
	"locale" text,
	"deletion_requested_at" timestamp,
	"deleted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "auth"."verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "channel_members" (
	"channel_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"role" "channel_member_role" DEFAULT 'member' NOT NULL,
	"notify" "channel_notify",
	"muted" boolean DEFAULT false NOT NULL,
	"suppress_broadcasts" boolean DEFAULT false NOT NULL,
	"last_read_seq" bigint DEFAULT 0 NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "channel_members_channel_id_actor_id_pk" PRIMARY KEY("channel_id","actor_id")
);
--> statement-breakpoint
CREATE TABLE "channel_message_reactions" (
	"message_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"emoji" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "channel_message_reactions_message_id_actor_id_emoji_pk" PRIMARY KEY("message_id","actor_id","emoji")
);
--> statement-breakpoint
CREATE TABLE "channel_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"channel_id" uuid NOT NULL,
	"seq" bigint NOT NULL,
	"thread_root_id" uuid,
	"author_id" uuid,
	"body" text NOT NULL,
	"subtype" "channel_message_subtype",
	"inviter_id" uuid,
	"mentioned_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"broadcast" "channel_broadcast",
	"client_id" text,
	"reply_count" integer DEFAULT 0 NOT NULL,
	"last_reply_at" timestamp with time zone,
	"edited_at" timestamp with time zone,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "channel_notification_prefs" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"notify" "channel_notify" DEFAULT 'mentions' NOT NULL,
	"show_preview" boolean DEFAULT true NOT NULL,
	"keywords" text[] DEFAULT '{}'::text[] NOT NULL,
	"paused_until" timestamp with time zone,
	"schedule_enabled" boolean DEFAULT false NOT NULL,
	"schedule_days" integer[] DEFAULT '{0,1,2,3,4,5,6}'::integer[] NOT NULL,
	"schedule_start_minute" integer DEFAULT 480 NOT NULL,
	"schedule_end_minute" integer DEFAULT 1320 NOT NULL,
	"time_zone" text,
	"dock_bounce" "dock_bounce" DEFAULT 'off' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "channel_thread_follows" (
	"root_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"channel_id" uuid NOT NULL,
	"following" boolean DEFAULT true NOT NULL,
	"last_read_seq" bigint DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "channel_thread_follows_root_id_actor_id_pk" PRIMARY KEY("root_id","actor_id")
);
--> statement-breakpoint
CREATE TABLE "channels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"kind" "channel_kind" DEFAULT 'channel' NOT NULL,
	"visibility" "channel_visibility" DEFAULT 'public' NOT NULL,
	"created_by_user_id" uuid,
	"last_seq" bigint DEFAULT 0 NOT NULL,
	"last_message_at" timestamp with time zone,
	"archived_at" timestamp with time zone,
	"task_project_id" uuid,
	"linear_project_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_items" (
	"session_id" uuid NOT NULL,
	"item_id" text NOT NULL,
	"organization_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"turn_id" text NOT NULL,
	"kind" text NOT NULL,
	"seq" integer NOT NULL,
	"first_seq" integer NOT NULL,
	"epoch" text NOT NULL,
	"started_at" timestamp with time zone,
	"body" jsonb NOT NULL,
	"search_text" text DEFAULT '' NOT NULL,
	"search" "tsvector" GENERATED ALWAYS AS (to_tsvector('english', chat_search_text(search_text))) STORED,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chat_items_session_id_item_id_pk" PRIMARY KEY("session_id","item_id")
);
--> statement-breakpoint
CREATE TABLE "chat_transcripts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"organization_id" uuid NOT NULL,
	"file_id" uuid NOT NULL,
	"harness" text NOT NULL,
	"harness_session_id" text NOT NULL,
	"source_cwd" text NOT NULL,
	"byte_length" bigint NOT NULL,
	"sha256" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_turns" (
	"session_id" uuid NOT NULL,
	"turn_id" text NOT NULL,
	"seq" integer NOT NULL,
	"first_seq" integer NOT NULL,
	"epoch" text NOT NULL,
	"status" text NOT NULL,
	"body" jsonb NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"usage" jsonb,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chat_turns_session_id_turn_id_pk" PRIMARY KEY("session_id","turn_id")
);
--> statement-breakpoint
CREATE TABLE "chats"."agent_reads" (
	"agent_id" uuid NOT NULL,
	"group_id" uuid NOT NULL,
	"last_read_message_id" uuid NOT NULL,
	"last_read_message_at" timestamp with time zone NOT NULL,
	"last_read_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agent_reads_agent_id_group_id_pk" PRIMARY KEY("agent_id","group_id")
);
--> statement-breakpoint
CREATE TABLE "chats"."agent_seed_files" (
	"agent_id" uuid NOT NULL,
	"path" text NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agent_seed_files_agent_id_path_pk" PRIMARY KEY("agent_id","path")
);
--> statement-breakpoint
CREATE TABLE "chats"."agents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"kind" "chats"."agent_kind" NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"look" text,
	"owner_user_id" uuid,
	"group_id" uuid,
	"status" "chats"."agent_status" DEFAULT 'stopped' NOT NULL,
	"listing_slug" text,
	"listing_version" text,
	"dolphin_access" boolean DEFAULT false NOT NULL,
	"plugins" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"box_id" text,
	"last_active_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agents_kind_owner_check" CHECK (("chats"."agents"."kind" in ('group', 'added') and "chats"."agents"."group_id" is not null and "chats"."agents"."owner_user_id" is null) or ("chats"."agents"."kind" not in ('group', 'added') and "chats"."agents"."group_id" is null and "chats"."agents"."owner_user_id" is not null))
);
--> statement-breakpoint
CREATE TABLE "chats"."app_calls" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"agent_id" uuid,
	"owner_user_id" uuid,
	"asked_by_user_id" uuid,
	"group_id" uuid,
	"app" text NOT NULL,
	"tool" text NOT NULL,
	"ok" boolean NOT NULL,
	"workspace_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chats"."briefs" (
	"group_id" uuid NOT NULL,
	"agent_id" uuid NOT NULL,
	"topics" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "briefs_group_id_agent_id_pk" PRIMARY KEY("group_id","agent_id")
);
--> statement-breakpoint
CREATE TABLE "chats"."group_agents" (
	"group_id" uuid NOT NULL,
	"agent_id" uuid NOT NULL,
	"added_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "group_agents_group_id_agent_id_pk" PRIMARY KEY("group_id","agent_id")
);
--> statement-breakpoint
CREATE TABLE "chats"."group_members" (
	"group_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "chats"."member_role" DEFAULT 'member' NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "group_members_group_id_user_id_pk" PRIMARY KEY("group_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "chats"."groups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"kind" "chats"."group_kind" NOT NULL,
	"title" text NOT NULL,
	"created_by" uuid,
	"jev_spoke_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chats"."messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"author_id" uuid,
	"author_agent_id" uuid,
	"text" text NOT NULL,
	"task_id" uuid,
	"question_id" uuid,
	"file_id" uuid,
	"client_id" text,
	"turn_id" uuid,
	"reply_to_id" uuid,
	"edited_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chats"."model_usage" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"user_id" uuid,
	"agent_id" uuid,
	"model" text NOT NULL,
	"input_tokens" integer NOT NULL,
	"output_tokens" integer NOT NULL,
	"cache_read_tokens" integer DEFAULT 0 NOT NULL,
	"cache_write_tokens" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chats"."questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"agent_id" uuid,
	"turn_id" uuid,
	"task_id" uuid,
	"kind" "chats"."question_kind" NOT NULL,
	"title" text NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"options" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"parts" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"allow_other" boolean DEFAULT false NOT NULL,
	"placeholder" text DEFAULT '' NOT NULL,
	"for_user_id" uuid,
	"status" "chats"."question_status" DEFAULT 'open' NOT NULL,
	"turn_waiting" boolean DEFAULT true NOT NULL,
	"answer" text,
	"answers" jsonb,
	"typed" boolean DEFAULT false NOT NULL,
	"answered_by" uuid,
	"answered_at" timestamp with time zone,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chats"."reads" (
	"user_id" uuid NOT NULL,
	"group_id" uuid NOT NULL,
	"last_read_message_id" uuid NOT NULL,
	"last_read_message_at" timestamp with time zone NOT NULL,
	"last_read_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reads_user_id_group_id_pk" PRIMARY KEY("user_id","group_id")
);
--> statement-breakpoint
CREATE TABLE "chats"."task_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_id" uuid NOT NULL,
	"kind" "chats"."task_note_kind" NOT NULL,
	"text" text DEFAULT '' NOT NULL,
	"user_id" uuid,
	"agent_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chats"."task_series" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"assignee_user_id" uuid,
	"assignee_agent_id" uuid,
	"rrule" text NOT NULL,
	"timezone" text NOT NULL,
	"dtstart" timestamp with time zone NOT NULL,
	"version" integer DEFAULT 0 NOT NULL,
	"next_at" timestamp with time zone,
	"created_by" uuid,
	"created_by_agent_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chats"."tasks" (
	"task_id" uuid PRIMARY KEY NOT NULL,
	"group_id" uuid NOT NULL,
	"assignee_agent_id" uuid,
	"created_by_agent_id" uuid,
	"scheduled_at" timestamp with time zone,
	"remind" boolean DEFAULT false NOT NULL,
	"schedule_version" integer DEFAULT 0 NOT NULL,
	"armed_version" integer,
	"arming_at" timestamp with time zone,
	"series_id" uuid,
	"occurrence_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chats"."turns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agent_id" uuid NOT NULL,
	"group_id" uuid NOT NULL,
	"message_id" uuid,
	"prompt" text,
	"user_id" uuid,
	"parent_turn_id" uuid,
	"task_id" uuid,
	"status" "chats"."turn_status" DEFAULT 'queued' NOT NULL,
	"superseded" boolean DEFAULT false NOT NULL,
	"box_id" text,
	"answer" text,
	"error" text,
	"trace" jsonb,
	"started_at" timestamp with time zone,
	"settled_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "github_installations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"connected_by_user_id" uuid NOT NULL,
	"installation_id" text NOT NULL,
	"account_login" text NOT NULL,
	"account_type" text NOT NULL,
	"permissions" jsonb,
	"suspended" boolean DEFAULT false NOT NULL,
	"suspended_at" timestamp,
	"last_synced_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "github_installations_installation_id_unique" UNIQUE("installation_id")
);
--> statement-breakpoint
CREATE TABLE "github_pull_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"repository_id" uuid NOT NULL,
	"organization_id" uuid NOT NULL,
	"pr_number" integer NOT NULL,
	"node_id" text NOT NULL,
	"head_branch" text NOT NULL,
	"head_sha" text NOT NULL,
	"base_branch" text NOT NULL,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"author_login" text NOT NULL,
	"author_avatar_url" text,
	"state" text NOT NULL,
	"is_draft" boolean DEFAULT false NOT NULL,
	"additions" integer DEFAULT 0 NOT NULL,
	"deletions" integer DEFAULT 0 NOT NULL,
	"changed_files" integer DEFAULT 0 NOT NULL,
	"review_decision" text,
	"checks_status" text DEFAULT 'none' NOT NULL,
	"checks" jsonb DEFAULT '[]'::jsonb,
	"merged_at" timestamp,
	"closed_at" timestamp,
	"last_synced_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "github_pull_requests_repo_pr_unique" UNIQUE("repository_id","pr_number")
);
--> statement-breakpoint
CREATE TABLE "github_repositories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"installation_id" uuid NOT NULL,
	"organization_id" uuid NOT NULL,
	"repo_id" text NOT NULL,
	"owner" text NOT NULL,
	"name" text NOT NULL,
	"full_name" text NOT NULL,
	"default_branch" text DEFAULT 'main' NOT NULL,
	"is_private" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "github_repositories_repo_id_unique" UNIQUE("repo_id")
);
--> statement-breakpoint
CREATE TABLE "ingest"."webhook_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider" "integration_provider" NOT NULL,
	"event_id" text NOT NULL,
	"event_type" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"processed_at" timestamp,
	"error" text,
	"retry_count" integer DEFAULT 0 NOT NULL,
	"received_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leaderboard_daily" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"day" date NOT NULL,
	"provider" text NOT NULL,
	"model" text NOT NULL,
	"host_id" text NOT NULL,
	"uncached_input" bigint DEFAULT 0 NOT NULL,
	"cached_input" bigint DEFAULT 0 NOT NULL,
	"cache_write_5m" bigint DEFAULT 0 NOT NULL,
	"cache_write_1h" bigint DEFAULT 0 NOT NULL,
	"output" bigint DEFAULT 0 NOT NULL,
	"reasoning_output" bigint DEFAULT 0 NOT NULL,
	"tokens" bigint DEFAULT 0 NOT NULL,
	"usd_estimate" numeric(14, 6) DEFAULT '0' NOT NULL,
	"approximate" boolean DEFAULT false NOT NULL,
	"sessions" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "leaderboard_daily_identity_key" UNIQUE("user_id","day","provider","model","host_id")
);
--> statement-breakpoint
CREATE TABLE "leaderboard_daily_factory" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"day" date NOT NULL,
	"host_id" text NOT NULL,
	"sessions" integer DEFAULT 0 NOT NULL,
	"parallel_sessions" numeric(6, 2) DEFAULT '0' NOT NULL,
	"agent_prs_merged" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "leaderboard_daily_factory_identity_key" UNIQUE("user_id","day","host_id")
);
--> statement-breakpoint
CREATE TABLE "leaderboard_participants" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"handle" text NOT NULL,
	"visibility" "leaderboard_visibility" DEFAULT 'public' NOT NULL,
	"organization_id" uuid,
	"opted_in_at" timestamp with time zone DEFAULT now() NOT NULL,
	"revoked_at" timestamp with time zone,
	"flagged_at" timestamp with time zone,
	"last_published_at" timestamp with time zone,
	"payload_version" integer DEFAULT 1 NOT NULL,
	"tokens" bigint DEFAULT 0 NOT NULL,
	"usd" numeric(20, 6) DEFAULT '0' NOT NULL,
	"sessions" integer DEFAULT 0 NOT NULL,
	"uncached_input" bigint DEFAULT 0 NOT NULL,
	"cached_input" bigint DEFAULT 0 NOT NULL,
	"cache_write_5m" bigint DEFAULT 0 NOT NULL,
	"cache_write_1h" bigint DEFAULT 0 NOT NULL,
	"output" bigint DEFAULT 0 NOT NULL,
	"reasoning_output" bigint DEFAULT 0 NOT NULL,
	"approximate" boolean DEFAULT false NOT NULL,
	"day_range_start" date,
	"day_range_end" date,
	"tier" integer DEFAULT 0 NOT NULL,
	"tier_computed_at" timestamp with time zone,
	"active_days" integer DEFAULT 0 NOT NULL,
	"axis_width" numeric(6, 2) DEFAULT '0' NOT NULL,
	"axis_depth" bigint DEFAULT 0 NOT NULL,
	"axis_output" numeric(8, 2) DEFAULT '0' NOT NULL,
	"axis_cost" numeric(10, 2) DEFAULT '0' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "leaderboard_participants_handle_unique" UNIQUE("handle")
);
--> statement-breakpoint
CREATE TABLE "organization_plugin_sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"repo" text NOT NULL,
	"ref" text,
	"path" text DEFAULT '' NOT NULL,
	"synced_sha" text,
	"synced_at" timestamp,
	"sync_error" text,
	"sync_problems" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"added_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "organization_plugin_sources_id_organization_unique" UNIQUE("id","organization_id")
);
--> statement-breakpoint
CREATE TABLE "organization_plugins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"source_id" uuid,
	"name" text NOT NULL,
	"version" text NOT NULL,
	"manifest" jsonb NOT NULL,
	"content_hash" text NOT NULL,
	"source_fingerprint" text,
	"install_policy" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"removed_from_source_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plugin_installs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid,
	"user_id" uuid NOT NULL,
	"marketplace" text NOT NULL,
	"plugin_name" text NOT NULL,
	"version" text NOT NULL,
	"manifest" jsonb NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"organization_plugin_id" uuid,
	"installed_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plugin_marketplaces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"source_kind" text NOT NULL,
	"repo" text,
	"ref" text,
	"path" text,
	"added_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plugin_oauth_clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"issuer" text NOT NULL,
	"redirect_uri" text NOT NULL,
	"client_id" text NOT NULL,
	"client_secret" text,
	"client_secret_expires_at" timestamp,
	"registration_access_token" text,
	"registration_client_uri" text,
	"token_endpoint_auth_method" text,
	"scopes" text[],
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "handles" (
	"handle" text PRIMARY KEY NOT NULL,
	"owner_type" "handle_owner_type" NOT NULL,
	"user_id" uuid,
	"organization_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "handles_user_key" UNIQUE("user_id"),
	CONSTRAINT "handles_organization_key" UNIQUE("organization_id"),
	CONSTRAINT "handles_user_owner_key" UNIQUE("handle","user_id"),
	CONSTRAINT "handles_owner_matches_type" CHECK ((
				("handles"."owner_type" = 'user' and "handles"."user_id" is not null and "handles"."organization_id" is null)
				or ("handles"."owner_type" = 'organization' and "handles"."organization_id" is not null and "handles"."user_id" is null)
				or ("handles"."owner_type" = 'reserved' and "handles"."user_id" is null and "handles"."organization_id" is null)
			)),
	CONSTRAINT "handles_shape" CHECK (length("handles"."handle") between 2 and 39 and "handles"."handle" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "profile_awards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"tier" integer DEFAULT 0 NOT NULL,
	"value" numeric(20, 4) DEFAULT '0' NOT NULL,
	"awarded_on" date NOT NULL,
	"awarded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profile_awards_identity_key" UNIQUE("user_id","slug","tier")
);
--> statement-breakpoint
CREATE TABLE "public_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"handle" text NOT NULL,
	"visibility" "leaderboard_visibility" DEFAULT 'public' NOT NULL,
	"bio" text,
	"github_handle" text,
	"x_handle" text,
	"website_url" text,
	"organization_id" uuid,
	"opted_in_at" timestamp with time zone DEFAULT now() NOT NULL,
	"revoked_at" timestamp with time zone,
	"flagged_at" timestamp with time zone,
	"last_published_at" timestamp with time zone,
	"payload_version" integer DEFAULT 1 NOT NULL,
	"awards_catalog_version" integer DEFAULT 0 NOT NULL,
	"tokens" bigint DEFAULT 0 NOT NULL,
	"usd" numeric(20, 6) DEFAULT '0' NOT NULL,
	"sessions" integer DEFAULT 0 NOT NULL,
	"uncached_input" bigint DEFAULT 0 NOT NULL,
	"cached_input" bigint DEFAULT 0 NOT NULL,
	"cache_write_5m" bigint DEFAULT 0 NOT NULL,
	"cache_write_1h" bigint DEFAULT 0 NOT NULL,
	"output" bigint DEFAULT 0 NOT NULL,
	"reasoning_output" bigint DEFAULT 0 NOT NULL,
	"approximate" boolean DEFAULT false NOT NULL,
	"day_range_start" date,
	"day_range_end" date,
	"tier" integer DEFAULT 0 NOT NULL,
	"tier_computed_at" timestamp with time zone,
	"active_days" integer DEFAULT 0 NOT NULL,
	"axis_width" numeric(6, 2) DEFAULT '0' NOT NULL,
	"axis_depth" bigint DEFAULT 0 NOT NULL,
	"axis_output" numeric(8, 2) DEFAULT '0' NOT NULL,
	"axis_cost" numeric(10, 2) DEFAULT '0' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "public_profiles_handle_unique" UNIQUE("handle"),
	CONSTRAINT "public_profiles_bio_length" CHECK (length("public_profiles"."bio") <= 160),
	CONSTRAINT "public_profiles_website_scheme" CHECK ("public_profiles"."website_url" is null or "public_profiles"."website_url" ~ '^https://')
);
--> statement-breakpoint
CREATE TABLE "agent_commands" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"organization_id" uuid NOT NULL,
	"target_device_id" text,
	"target_device_type" text,
	"tool" text NOT NULL,
	"params" jsonb,
	"parent_command_id" uuid,
	"status" "command_status" DEFAULT 'pending' NOT NULL,
	"result" jsonb,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"executed_at" timestamp with time zone,
	"timeout_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "agent_credentials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"agent" text NOT NULL,
	"kind" "agent_credential_kind" NOT NULL,
	"encrypted_value" text NOT NULL,
	"base_url" text,
	"provider" text,
	"account_label" text,
	"last_validated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agent_credentials_user_id_agent_unique" UNIQUE("user_id","agent")
);
--> statement-breakpoint
CREATE TABLE "attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"file_id" uuid NOT NULL,
	"parent_kind" "attachment_parent_kind" NOT NULL,
	"parent_id" uuid NOT NULL,
	"path" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "automation_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"integration_connection_id" uuid,
	"provider" text NOT NULL,
	"event_type" text NOT NULL,
	"external_event_id" text NOT NULL,
	"resource_key" text,
	"title" text NOT NULL,
	"url" text,
	"repository_id" text,
	"ref" text,
	"actor_login" text,
	"actor_is_external" boolean,
	"payload" jsonb,
	"webhook_event_id" uuid,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"dispatch_input" jsonb,
	"dispatched_at" timestamp with time zone,
	CONSTRAINT "automation_events_dedup_unique" UNIQUE NULLS NOT DISTINCT("integration_connection_id","provider","external_event_id")
);
--> statement-breakpoint
CREATE TABLE "automation_prompt_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"automation_id" uuid NOT NULL,
	"author_user_id" uuid NOT NULL,
	"window_bucket" integer NOT NULL,
	"content" text NOT NULL,
	"content_hash" text NOT NULL,
	"source" "automation_prompt_source" NOT NULL,
	"restored_from_version_id" uuid,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "automation_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"automation_id" uuid NOT NULL,
	"organization_id" uuid NOT NULL,
	"title" text NOT NULL,
	"trigger_id" uuid,
	"event_id" uuid,
	"scheduled_for" timestamp with time zone,
	"resource_key" text,
	"host_id" text,
	"v2_workspace_id" uuid,
	"cloud_workspace_id" uuid,
	"session_kind" "automation_session_kind",
	"chat_session_id" uuid,
	"terminal_session_id" text,
	"status" "automation_run_status" NOT NULL,
	"error" text,
	"error_code" "automation_run_error_code",
	"dispatched_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "automation_triggers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"automation_id" uuid NOT NULL,
	"organization_id" uuid NOT NULL,
	"kind" "automation_trigger_kind" NOT NULL,
	"config" jsonb NOT NULL,
	"connection_id" uuid,
	"next_run_at" timestamp with time zone,
	"secret_hash" text,
	"secret_prefix" text,
	"secret_rotated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "automation_triggers_kind_matches_config" CHECK (config->>'kind' = kind::text)
);
--> statement-breakpoint
CREATE TABLE "automations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"owner_user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"prompt" text NOT NULL,
	"agent" text NOT NULL,
	"target_host_id" text,
	"v2_project_id" uuid,
	"v2_workspace_id" uuid,
	"cloud_workspace_id" uuid,
	"environment_id" uuid,
	"tags" jsonb DEFAULT '["automation"]'::jsonb NOT NULL,
	"group_name" text,
	"continue_agent_session" boolean DEFAULT false NOT NULL,
	"reuse_workspace" boolean DEFAULT false NOT NULL,
	"machine_size" text,
	"enabled" boolean DEFAULT true NOT NULL,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "automations_id_org_unique" UNIQUE("id","organization_id")
);
--> statement-breakpoint
CREATE TABLE "aws_marketplace_customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"license_arn" text NOT NULL,
	"aws_account_id" text NOT NULL,
	"customer_identifier" text,
	"product_code" text NOT NULL,
	"agreement_id" text,
	"organization_id" uuid,
	"linked_by_user_id" uuid,
	"linked_at" timestamp,
	"claim_token_hash" text,
	"claim_expires_at" timestamp,
	"status" text DEFAULT 'pending' NOT NULL,
	"plan_id" text,
	"seats" integer,
	"entitlement_expires_at" timestamp,
	"entitlements_synced_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"workspace_id" uuid,
	"v2_workspace_id" uuid,
	"title" text,
	"harness" text,
	"harness_session_id" text,
	"epoch" text,
	"last_seq" integer,
	"status" text,
	"last_active_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cloud_usage_daily" (
	"organization_id" uuid NOT NULL,
	"day" date NOT NULL,
	"user_id" uuid,
	"vcpus" integer NOT NULL,
	"gb_minutes" numeric NOT NULL,
	"seconds" numeric NOT NULL,
	"events" integer NOT NULL,
	CONSTRAINT "cloud_usage_daily_key" UNIQUE NULLS NOT DISTINCT("organization_id","day","user_id","vcpus")
);
--> statement-breakpoint
CREATE TABLE "cloud_usage_events" (
	"boot_id" text NOT NULL,
	"lock_seq" integer NOT NULL,
	"feature" "cloud_usage_feature" NOT NULL,
	"organization_id" uuid NOT NULL,
	"cloud_workspace_id" uuid,
	"user_id" uuid,
	"window_from" timestamp with time zone NOT NULL,
	"window_to" timestamp with time zone NOT NULL,
	"amount" numeric(20, 6) NOT NULL,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cloud_usage_events_boot_id_lock_seq_feature_window_from_pk" PRIMARY KEY("boot_id","lock_seq","feature","window_from")
);
--> statement-breakpoint
CREATE TABLE "cloud_workspace_activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cloud_workspace_id" uuid NOT NULL,
	"actor_kind" "actor_kind" NOT NULL,
	"actor_user_id" uuid,
	"event" "cloud_workspace_activity_event",
	"from_name" text,
	"to_name" text,
	"from_visibility" "cloud_workspace_visibility",
	"to_visibility" "cloud_workspace_visibility",
	"target_user_id" uuid,
	"target_team_id" uuid,
	"target_email" text,
	"from_project_id" uuid,
	"to_project_id" uuid,
	"added_label_ids" uuid[],
	"removed_label_ids" uuid[],
	"linked_task_id" uuid,
	"unlinked_task_id" uuid,
	"pr_url" text,
	"page_id" uuid,
	"suggestion_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cloud_workspace_boots" (
	"id" text PRIMARY KEY NOT NULL,
	"vercel_session_id" text,
	"organization_id" uuid NOT NULL,
	"cloud_workspace_id" uuid,
	"memory_mb" integer NOT NULL,
	"vcpus" integer NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"stopped_at" timestamp with time zone,
	"lock_seq" integer DEFAULT 0 NOT NULL,
	"lock_open" boolean DEFAULT true NOT NULL,
	"finalized_through" timestamp with time zone,
	"settle_lease_until" timestamp with time zone,
	"end_reason" "cloud_workspace_boot_end_reason",
	"origin" "cloud_workspace_boot_origin",
	"active_cpu_ms" bigint,
	"egress_bytes" bigint,
	"phases" jsonb,
	"trace_id" text,
	"pending_usage_events" jsonb,
	"created_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cloud_workspace_boots_vercel_session_id_unique" UNIQUE("vercel_session_id")
);
--> statement-breakpoint
CREATE TABLE "cloud_workspace_labels" (
	"cloud_workspace_id" uuid NOT NULL,
	"label_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cloud_workspace_labels_cloud_workspace_id_label_id_pk" PRIMARY KEY("cloud_workspace_id","label_id")
);
--> statement-breakpoint
CREATE TABLE "cloud_workspace_pull_requests" (
	"cloud_workspace_id" uuid NOT NULL,
	"repository_id" uuid NOT NULL,
	"pr_number" integer NOT NULL,
	"linked_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cloud_workspace_pull_requests_pk" PRIMARY KEY("cloud_workspace_id","repository_id","pr_number")
);
--> statement-breakpoint
CREATE TABLE "cloud_workspace_repositories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cloud_workspace_id" uuid NOT NULL,
	"repository_id" uuid NOT NULL,
	"path" text NOT NULL,
	CONSTRAINT "cloud_workspace_repositories_workspace_repository_unique" UNIQUE("cloud_workspace_id","repository_id")
);
--> statement-breakpoint
CREATE TABLE "cloud_workspace_shares" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"team_id" uuid,
	"invitation_id" uuid,
	"shared_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"cloud_workspace_id" uuid NOT NULL,
	CONSTRAINT "cloud_workspace_shares_one_grantee" CHECK (num_nonnulls(user_id, team_id, invitation_id) = 1)
);
--> statement-breakpoint
CREATE TABLE "cloud_workspace_tags" (
	"cloud_workspace_id" uuid NOT NULL,
	"tag" text NOT NULL,
	"created_by_user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cloud_workspace_tags_cloud_workspace_id_tag_created_by_user_id_pk" PRIMARY KEY("cloud_workspace_id","tag","created_by_user_id")
);
--> statement-breakpoint
CREATE TABLE "cloud_workspace_tasks" (
	"cloud_workspace_id" uuid NOT NULL,
	"task_id" uuid NOT NULL,
	"linked_by_kind" "actor_kind" NOT NULL,
	"linked_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cloud_workspace_tasks_cloud_workspace_id_task_id_pk" PRIMARY KEY("cloud_workspace_id","task_id")
);
--> statement-breakpoint
CREATE TABLE "cloud_workspaces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"branch" text NOT NULL,
	"base_branch" text NOT NULL,
	"provider" text DEFAULT 'vercel' NOT NULL,
	"provider_sandbox_id" text NOT NULL,
	"sandbox_url" text,
	"status" "cloud_workspace_status" DEFAULT 'provisioning' NOT NULL,
	"visibility" "cloud_workspace_visibility" DEFAULT 'org' NOT NULL,
	"environment_id" uuid NOT NULL,
	"host_version" text,
	"boot_agent_credential_digest" text,
	"agent_status" text,
	"agent_status_at" timestamp with time zone,
	"prompt" text,
	"description" text,
	"project_id" uuid,
	"deleted_at" timestamp with time zone,
	"usage_stop_at" timestamp with time zone,
	"sandbox_expires_at" timestamp with time zone,
	"sandbox_session_id" text,
	"machine_size" text,
	"created_by_user_id" uuid,
	"failure_reason" "cloud_workspace_failure_reason",
	"failed_at" timestamp with time zone,
	"drive_name" text,
	"version" smallint DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cloud_workspaces_provider_sandbox_id_unique" UNIQUE("provider","provider_sandbox_id")
);
--> statement-breakpoint
CREATE TABLE "connections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"connected_by_user_id" uuid NOT NULL,
	"connector" text NOT NULL,
	"owner_kind" text NOT NULL,
	"auth_method" text NOT NULL,
	"access_token" text NOT NULL,
	"refresh_token" text,
	"token_expires_at" timestamp,
	"scopes" text[],
	"issuer" text,
	"resource" text,
	"oauth_client_id" text,
	"external_account_id" text NOT NULL,
	"external_account_label" text,
	"external_user_id" text,
	"external_user_label" text,
	"nickname" text,
	"config" jsonb,
	"state" jsonb,
	"disconnected_at" timestamp,
	"disconnect_reason" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "connections_user_identity_present" CHECK (owner_kind <> 'user' OR external_user_id IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "deal_redemptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" text NOT NULL,
	"external_redemption_id" text NOT NULL,
	"deal_id" integer NOT NULL,
	"email" text,
	"name" text,
	"company_name" text,
	"company_batch" text,
	"status" text NOT NULL,
	"organization_id" uuid,
	"stripe_subscription_id" text,
	"promotion_code" text,
	"payload" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "desktop_notices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"severity" "desktop_notice_severity" NOT NULL,
	"trigger" "desktop_notice_trigger" DEFAULT 'immediate' NOT NULL,
	"min_version" text,
	"max_version" text,
	"platforms" text[],
	"channels" text[],
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"body" text NOT NULL,
	"cta_label" text,
	"cta_action" "desktop_notice_cta_action",
	"cta_url" text,
	"dismissible" boolean DEFAULT true NOT NULL,
	"active" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "environment_builds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"environment_id" uuid NOT NULL,
	"organization_id" uuid NOT NULL,
	"status" "environment_build_status" DEFAULT 'running' NOT NULL,
	"trigger" "environment_build_trigger" NOT NULL,
	"kind" "environment_build_kind" NOT NULL,
	"repository_ids" uuid[] NOT NULL,
	"primary_repository_id" uuid,
	"commit_sha" text,
	"golden_ref" text,
	"provider_sandbox_id" text,
	"provider_session_ids" text[] DEFAULT '{}' NOT NULL,
	"workflow_run_id" text,
	"golden_deleted_at" timestamp with time zone,
	"template_drive" text,
	"template_deleted_at" timestamp with time zone,
	"error" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "environment_projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"environment_id" uuid NOT NULL,
	"project_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "environment_projects_environment_id_project_id_unique" UNIQUE("environment_id","project_id")
);
--> statement-breakpoint
CREATE TABLE "environment_repositories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"environment_id" uuid NOT NULL,
	"repository_id" uuid NOT NULL,
	CONSTRAINT "environment_repositories_environment_id_repository_id_unique" UNIQUE("environment_id","repository_id")
);
--> statement-breakpoint
CREATE TABLE "environment_secrets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"environment_id" uuid NOT NULL,
	"key" text NOT NULL,
	"encrypted_value" text NOT NULL,
	"sensitive" boolean NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "environment_secrets_environment_id_organization_id_key_unique" UNIQUE("environment_id","organization_id","key")
);
--> statement-breakpoint
CREATE TABLE "environments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"provider" text DEFAULT 'vercel' NOT NULL,
	"source_kind" "environment_source_kind" NOT NULL,
	"source_ref" text NOT NULL,
	"region" text DEFAULT 'sfo1' NOT NULL,
	"bundle_sha" text NOT NULL,
	"version" smallint DEFAULT 1 NOT NULL,
	"primary_repository_id" uuid,
	"scope" "environment_scope" DEFAULT 'organization' NOT NULL,
	"machine_size" text,
	"config" text,
	"created_by_user_id" uuid,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"content_type" text NOT NULL,
	"size_bytes" bigint NOT NULL,
	"sha256" text NOT NULL,
	"status" "file_status" DEFAULT 'pending' NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "github_user_connections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"github_user_id" text NOT NULL,
	"login" text NOT NULL,
	"name" text,
	"encrypted_access_token" text NOT NULL,
	"access_token_expires_at" timestamp with time zone,
	"encrypted_refresh_token" text,
	"refresh_token_expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "github_user_connections_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "integration_connections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"connected_by_user_id" uuid NOT NULL,
	"provider" "integration_provider" NOT NULL,
	"access_token" text NOT NULL,
	"refresh_token" text,
	"token_expires_at" timestamp,
	"disconnected_at" timestamp,
	"disconnect_reason" text,
	"external_org_id" text,
	"external_org_name" text,
	"config" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "page_comment_reads" (
	"user_id" uuid NOT NULL,
	"page_id" uuid NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "page_comment_reads_user_id_page_id_pk" PRIMARY KEY("user_id","page_id")
);
--> statement-breakpoint
CREATE TABLE "page_comment_threads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page_id" uuid NOT NULL,
	"page_version_id" uuid NOT NULL,
	"anchor_kind" "page_comment_anchor_kind" NOT NULL,
	"intent" "page_comment_intent",
	"anchor" jsonb,
	"anchor_text" text,
	"created_by_user_id" uuid,
	"agent_activated_at" timestamp with time zone,
	"agent_activated_by_user_id" uuid,
	"resolved_at" timestamp with time zone,
	"resolved_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "page_comment_threads_anchor_matches_kind" CHECK ((anchor_kind = 'page') = (anchor IS NULL))
);
--> statement-breakpoint
CREATE TABLE "page_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"thread_id" uuid NOT NULL,
	"author_kind" "page_comment_author_kind" DEFAULT 'human' NOT NULL,
	"author_user_id" uuid,
	"agent_session_id" text,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "page_comments_agent_has_session" CHECK (author_kind <> 'agent' OR agent_session_id IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "page_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page_id" uuid NOT NULL,
	"reported_version" integer,
	"reason" text NOT NULL,
	"details" text,
	"status" "page_report_status" DEFAULT 'open' NOT NULL,
	"reported_by_user_id" uuid,
	"reporter_email" text,
	"reporter_ip_hash" text,
	"reviewed_by_user_id" uuid,
	"reviewed_at" timestamp with time zone,
	"review_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "page_shares" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"team_id" uuid,
	"invitation_id" uuid,
	"shared_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"page_id" uuid NOT NULL,
	"role" "page_share_role" DEFAULT 'comment' NOT NULL,
	CONSTRAINT "page_shares_one_grantee" CHECK (num_nonnulls(user_id, team_id, invitation_id) = 1)
);
--> statement-breakpoint
CREATE TABLE "page_tool_grants" (
	"page_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"plugin" text NOT NULL,
	"connection_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "page_tool_grants_page_id_user_id_plugin_pk" PRIMARY KEY("page_id","user_id","plugin")
);
--> statement-breakpoint
CREATE TABLE "page_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"label" text,
	"storage_key" text NOT NULL,
	"content_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"sha256" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_user_id" uuid,
	CONSTRAINT "page_versions_page_id_version_unique" UNIQUE("page_id","version")
);
--> statement-breakpoint
CREATE TABLE "pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"organization_id" uuid NOT NULL,
	"created_by_user_id" uuid,
	"title" text NOT NULL,
	"description" text,
	"visibility" "page_visibility" DEFAULT 'just_me' NOT NULL,
	"organization_role" "page_share_role" DEFAULT 'comment' NOT NULL,
	"shared_version" integer,
	"taken_down_at" timestamp with time zone,
	"taken_down_by_user_id" uuid,
	"taken_down_note" text,
	"watched_by_agent" text,
	"watch_state" jsonb,
	"watch_heartbeat_at" timestamp with time zone,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"github_repository_id" uuid,
	"repo_owner" text NOT NULL,
	"repo_name" text NOT NULL,
	"repo_url" text NOT NULL,
	"default_branch" text DEFAULT 'main' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "projects_org_slug_unique" UNIQUE("organization_id","slug")
);
--> statement-breakpoint
CREATE TABLE "sandbox_bundles" (
	"sha" text PRIMARY KEY NOT NULL,
	"image_ref" text NOT NULL,
	"released_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "submitted_prompts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"organization_id" uuid,
	"prompt_text" text NOT NULL,
	"submitter_name" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"plan" text NOT NULL,
	"reference_id" uuid NOT NULL,
	"stripe_customer_id" text,
	"stripe_subscription_id" text,
	"status" text DEFAULT 'incomplete' NOT NULL,
	"period_start" timestamp,
	"period_end" timestamp,
	"trial_start" timestamp,
	"trial_end" timestamp,
	"cancel_at_period_end" boolean DEFAULT false,
	"cancel_at" timestamp,
	"canceled_at" timestamp,
	"ended_at" timestamp,
	"seats" integer,
	"billing_interval" text,
	"stripe_schedule_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "suggestions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"kind" "suggestion_kind" NOT NULL,
	"subject_type" "suggestion_entity" NOT NULL,
	"subject_id" uuid NOT NULL,
	"object_type" "suggestion_entity",
	"object_id" uuid,
	"payload" jsonb,
	"reason" text,
	"source" text NOT NULL,
	"status" "suggestion_status" DEFAULT 'pending' NOT NULL,
	"proposed_by_kind" "actor_kind" NOT NULL,
	"proposed_by_user_id" uuid,
	"automation_id" uuid,
	"decided_by_user_id" uuid,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "task_activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_id" uuid NOT NULL,
	"actor_kind" "actor_kind" NOT NULL,
	"actor_user_id" uuid,
	"from_title" text,
	"to_title" text,
	"from_status_id" uuid,
	"to_status_id" uuid,
	"from_priority" "task_priority",
	"to_priority" "task_priority",
	"from_assignee_id" uuid,
	"to_assignee_id" uuid,
	"from_project_id" uuid,
	"to_project_id" uuid,
	"from_channel_id" uuid,
	"to_channel_id" uuid,
	"description_edited" boolean DEFAULT false NOT NULL,
	"added_label_ids" uuid[],
	"removed_label_ids" uuid[],
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "task_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_id" uuid NOT NULL,
	"author_user_id" uuid,
	"parent_comment_id" uuid,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"edited_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "task_imports" (
	"task_id" uuid PRIMARY KEY NOT NULL,
	"organization_id" uuid NOT NULL,
	"provider" "integration_provider" NOT NULL,
	"external_id" text NOT NULL,
	"external_url" text NOT NULL,
	"imported_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "task_imports_org_provider_external_unique" UNIQUE("organization_id","provider","external_id")
);
--> statement-breakpoint
CREATE TABLE "task_label_assignments" (
	"task_id" uuid NOT NULL,
	"label_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "task_label_assignments_task_id_label_id_pk" PRIMARY KEY("task_id","label_id")
);
--> statement-breakpoint
CREATE TABLE "task_labels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"team_id" uuid,
	"name" text NOT NULL,
	"color" text,
	"parent_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "task_project_tasks" (
	"project_id" uuid NOT NULL,
	"task_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "task_project_tasks_task_id_unique" UNIQUE("task_id")
);
--> statement-breakpoint
CREATE TABLE "task_projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"icon" text,
	"color" text,
	"state" "task_project_state" DEFAULT 'planned' NOT NULL,
	"lead_user_id" uuid,
	"start_date" date,
	"target_date" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "task_sequences" (
	"team_id" uuid PRIMARY KEY NOT NULL,
	"organization_id" uuid NOT NULL,
	"key" text NOT NULL,
	"last_number" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "task_sequences_organization_key_unique" UNIQUE("organization_id","key")
);
--> statement-breakpoint
CREATE TABLE "task_statuses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"type" text NOT NULL,
	"position" real NOT NULL,
	"progress_percent" real,
	"external_provider" "integration_provider",
	"external_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "task_statuses_org_external_unique" UNIQUE("organization_id","external_provider","external_id")
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text DEFAULT NULL NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"status_id" uuid NOT NULL,
	"priority" "task_priority" DEFAULT 'none' NOT NULL,
	"organization_id" uuid NOT NULL,
	"assignee_id" uuid,
	"creator_id" uuid NOT NULL,
	"team_id" uuid DEFAULT NULL NOT NULL,
	"number" integer DEFAULT NULL NOT NULL,
	"estimate" integer,
	"due_date" timestamp,
	"labels" jsonb DEFAULT '[]'::jsonb,
	"branch" text,
	"pr_url" text,
	"started_at" timestamp,
	"completed_at" timestamp,
	"deleted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tasks_org_slug_unique" UNIQUE("organization_id","slug"),
	CONSTRAINT "tasks_team_number_unique" UNIQUE("team_id","number")
);
--> statement-breakpoint
CREATE TABLE "user_identities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"organization_id" uuid NOT NULL,
	"provider" text NOT NULL,
	"external_id" text NOT NULL,
	"external_scope_id" text,
	"handle" text,
	"display_name" text,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_identities_account_unique" UNIQUE NULLS NOT DISTINCT("organization_id","provider","external_scope_id","external_id")
);
--> statement-breakpoint
CREATE TABLE "v2_clients" (
	"organization_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"machine_id" text NOT NULL,
	"type" "v2_client_type" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "v2_clients_organization_id_user_id_machine_id_pk" PRIMARY KEY("organization_id","user_id","machine_id")
);
--> statement-breakpoint
CREATE TABLE "v2_hosts" (
	"organization_id" uuid NOT NULL,
	"machine_id" text NOT NULL,
	"name" text NOT NULL,
	"wake_command" text,
	"version" text,
	"platform" text,
	"install_source" text,
	"allow_cloud_workspaces" boolean DEFAULT false NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "v2_hosts_organization_id_machine_id_pk" PRIMARY KEY("organization_id","machine_id")
);
--> statement-breakpoint
CREATE TABLE "v2_projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"repo_clone_url" text,
	"github_repository_id" uuid,
	"icon_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "v2_projects_org_slug_unique" UNIQUE("organization_id","slug")
);
--> statement-breakpoint
CREATE TABLE "v2_users_hosts" (
	"organization_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"host_id" text NOT NULL,
	"role" "v2_users_host_role" DEFAULT 'member' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "v2_users_hosts_organization_id_user_id_host_id_pk" PRIMARY KEY("organization_id","user_id","host_id")
);
--> statement-breakpoint
CREATE TABLE "v2_workspaces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"host_id" text NOT NULL,
	"name" text NOT NULL,
	"branch" text NOT NULL,
	"type" "v2_workspace_type" DEFAULT 'worktree' NOT NULL,
	"created_by_user_id" uuid,
	"task_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workspace_pages" (
	"workspace_id" uuid NOT NULL,
	"page_id" uuid NOT NULL,
	"entry_path" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workspace_pages_workspace_id_page_id_pk" PRIMARY KEY("workspace_id","page_id")
);
--> statement-breakpoint
CREATE TABLE "workspaces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"name" text NOT NULL,
	"type" "workspace_type" NOT NULL,
	"config" jsonb NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "slack_thread_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"team_id" text NOT NULL,
	"channel_id" text NOT NULL,
	"thread_ts" text NOT NULL,
	"started_by_user_id" uuid,
	"status" text DEFAULT 'idle' NOT NULL,
	"quiet" boolean DEFAULT false NOT NULL,
	"stop_requested_at" timestamp with time zone,
	"last_context_ts" text,
	"entity_log" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"queued_events" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"last_activity_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "slack_thread_sessions_thread_unique" UNIQUE("organization_id","team_id","channel_id","thread_ts")
);
--> statement-breakpoint
CREATE TABLE "user_settings" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"experimental_chat" boolean DEFAULT false NOT NULL,
	"cloud_onboarded" boolean DEFAULT false NOT NULL,
	"chat_send_mode" text DEFAULT 'steer' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "actors" ADD CONSTRAINT "actors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "actors" ADD CONSTRAINT "actors_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_memories" ADD CONSTRAINT "agent_memories_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_memories" ADD CONSTRAINT "agent_memories_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_routines" ADD CONSTRAINT "agent_routines_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_routines" ADD CONSTRAINT "agent_routines_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_routines" ADD CONSTRAINT "agent_routines_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_routines" ADD CONSTRAINT "agent_routines_channel_id_channels_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."channels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_routines" ADD CONSTRAINT "agent_routines_thread_root_id_channel_messages_id_fk" FOREIGN KEY ("thread_root_id") REFERENCES "public"."channel_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_sessions" ADD CONSTRAINT "agent_sessions_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_sessions" ADD CONSTRAINT "agent_sessions_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_sessions" ADD CONSTRAINT "agent_sessions_channel_id_channels_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."channels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_sessions" ADD CONSTRAINT "agent_sessions_thread_root_id_channel_messages_id_fk" FOREIGN KEY ("thread_root_id") REFERENCES "public"."channel_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_sessions" ADD CONSTRAINT "agent_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_sessions" ADD CONSTRAINT "agent_sessions_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_sessions" ADD CONSTRAINT "agent_sessions_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_sessions" ADD CONSTRAINT "agent_sessions_environment_id_environments_id_fk" FOREIGN KEY ("environment_id") REFERENCES "public"."environments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_sessions" ADD CONSTRAINT "agent_sessions_requested_by_user_id_users_id_fk" FOREIGN KEY ("requested_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_turns" ADD CONSTRAINT "agent_turns_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_turns" ADD CONSTRAINT "agent_turns_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_turns" ADD CONSTRAINT "agent_turns_session_id_agent_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."agent_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_turns" ADD CONSTRAINT "agent_turns_acting_user_id_users_id_fk" FOREIGN KEY ("acting_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_turns" ADD CONSTRAINT "agent_turns_trigger_message_id_channel_messages_id_fk" FOREIGN KEY ("trigger_message_id") REFERENCES "public"."channel_messages"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_turns" ADD CONSTRAINT "agent_turns_routine_id_agent_routines_id_fk" FOREIGN KEY ("routine_id") REFERENCES "public"."agent_routines"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agents" ADD CONSTRAINT "agents_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agents" ADD CONSTRAINT "agents_default_environment_id_environments_id_fk" FOREIGN KEY ("default_environment_id") REFERENCES "public"."environments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agents" ADD CONSTRAINT "agents_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."invitations" ADD CONSTRAINT "invitations_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."invitations" ADD CONSTRAINT "invitations_inviter_id_users_id_fk" FOREIGN KEY ("inviter_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."invitations" ADD CONSTRAINT "invitations_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "auth"."teams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."members" ADD CONSTRAINT "members_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."members" ADD CONSTRAINT "members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_access_tokens" ADD CONSTRAINT "oauth_access_tokens_client_id_oauth_clients_client_id_fk" FOREIGN KEY ("client_id") REFERENCES "auth"."oauth_clients"("client_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_access_tokens" ADD CONSTRAINT "oauth_access_tokens_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "auth"."sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_access_tokens" ADD CONSTRAINT "oauth_access_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_access_tokens" ADD CONSTRAINT "oauth_access_tokens_refresh_id_oauth_refresh_tokens_id_fk" FOREIGN KEY ("refresh_id") REFERENCES "auth"."oauth_refresh_tokens"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_clients" ADD CONSTRAINT "oauth_clients_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_consents" ADD CONSTRAINT "oauth_consents_client_id_oauth_clients_client_id_fk" FOREIGN KEY ("client_id") REFERENCES "auth"."oauth_clients"("client_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_consents" ADD CONSTRAINT "oauth_consents_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_refresh_tokens" ADD CONSTRAINT "oauth_refresh_tokens_client_id_oauth_clients_client_id_fk" FOREIGN KEY ("client_id") REFERENCES "auth"."oauth_clients"("client_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_refresh_tokens" ADD CONSTRAINT "oauth_refresh_tokens_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "auth"."sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_refresh_tokens" ADD CONSTRAINT "oauth_refresh_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."team_members" ADD CONSTRAINT "team_members_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "auth"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."team_members" ADD CONSTRAINT "team_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."team_members" ADD CONSTRAINT "team_members_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."teams" ADD CONSTRAINT "teams_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_members" ADD CONSTRAINT "channel_members_channel_id_channels_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."channels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_members" ADD CONSTRAINT "channel_members_actor_id_actors_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_message_reactions" ADD CONSTRAINT "channel_message_reactions_message_id_channel_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."channel_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_message_reactions" ADD CONSTRAINT "channel_message_reactions_actor_id_actors_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_messages" ADD CONSTRAINT "channel_messages_channel_id_channels_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."channels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_messages" ADD CONSTRAINT "channel_messages_thread_root_id_channel_messages_id_fk" FOREIGN KEY ("thread_root_id") REFERENCES "public"."channel_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_messages" ADD CONSTRAINT "channel_messages_author_id_actors_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."actors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_messages" ADD CONSTRAINT "channel_messages_inviter_id_actors_id_fk" FOREIGN KEY ("inviter_id") REFERENCES "public"."actors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_notification_prefs" ADD CONSTRAINT "channel_notification_prefs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_thread_follows" ADD CONSTRAINT "channel_thread_follows_root_id_channel_messages_id_fk" FOREIGN KEY ("root_id") REFERENCES "public"."channel_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_thread_follows" ADD CONSTRAINT "channel_thread_follows_actor_id_actors_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channel_thread_follows" ADD CONSTRAINT "channel_thread_follows_channel_id_channels_id_fk" FOREIGN KEY ("channel_id") REFERENCES "public"."channels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channels" ADD CONSTRAINT "channels_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channels" ADD CONSTRAINT "channels_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "channels" ADD CONSTRAINT "channels_task_project_id_task_projects_id_fk" FOREIGN KEY ("task_project_id") REFERENCES "public"."task_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_items" ADD CONSTRAINT "chat_items_session_id_chat_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."chat_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_items" ADD CONSTRAINT "chat_items_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_items" ADD CONSTRAINT "chat_items_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_transcripts" ADD CONSTRAINT "chat_transcripts_session_id_chat_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."chat_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_transcripts" ADD CONSTRAINT "chat_transcripts_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_transcripts" ADD CONSTRAINT "chat_transcripts_file_id_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."files"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_turns" ADD CONSTRAINT "chat_turns_session_id_chat_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."chat_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."agent_reads" ADD CONSTRAINT "agent_reads_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "chats"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."agent_reads" ADD CONSTRAINT "agent_reads_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."agent_seed_files" ADD CONSTRAINT "agent_seed_files_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "chats"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."agents" ADD CONSTRAINT "agents_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."agents" ADD CONSTRAINT "agents_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."agents" ADD CONSTRAINT "agents_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."app_calls" ADD CONSTRAINT "app_calls_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."app_calls" ADD CONSTRAINT "app_calls_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "chats"."agents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."app_calls" ADD CONSTRAINT "app_calls_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."app_calls" ADD CONSTRAINT "app_calls_asked_by_user_id_users_id_fk" FOREIGN KEY ("asked_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."app_calls" ADD CONSTRAINT "app_calls_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."briefs" ADD CONSTRAINT "briefs_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."briefs" ADD CONSTRAINT "briefs_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "chats"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."group_agents" ADD CONSTRAINT "group_agents_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."group_agents" ADD CONSTRAINT "group_agents_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "chats"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."group_agents" ADD CONSTRAINT "group_agents_added_by_users_id_fk" FOREIGN KEY ("added_by") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."group_members" ADD CONSTRAINT "group_members_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."group_members" ADD CONSTRAINT "group_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."groups" ADD CONSTRAINT "groups_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."groups" ADD CONSTRAINT "groups_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."messages" ADD CONSTRAINT "messages_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."messages" ADD CONSTRAINT "messages_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."messages" ADD CONSTRAINT "messages_author_agent_id_agents_id_fk" FOREIGN KEY ("author_agent_id") REFERENCES "chats"."agents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."messages" ADD CONSTRAINT "messages_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."messages" ADD CONSTRAINT "messages_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "chats"."questions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."messages" ADD CONSTRAINT "messages_file_id_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."files"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."messages" ADD CONSTRAINT "messages_turn_id_turns_id_fk" FOREIGN KEY ("turn_id") REFERENCES "chats"."turns"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."messages" ADD CONSTRAINT "messages_reply_to_id_messages_id_fk" FOREIGN KEY ("reply_to_id") REFERENCES "chats"."messages"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."model_usage" ADD CONSTRAINT "model_usage_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."model_usage" ADD CONSTRAINT "model_usage_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."model_usage" ADD CONSTRAINT "model_usage_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "chats"."agents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."questions" ADD CONSTRAINT "questions_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."questions" ADD CONSTRAINT "questions_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "chats"."agents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."questions" ADD CONSTRAINT "questions_turn_id_turns_id_fk" FOREIGN KEY ("turn_id") REFERENCES "chats"."turns"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."questions" ADD CONSTRAINT "questions_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."questions" ADD CONSTRAINT "questions_for_user_id_users_id_fk" FOREIGN KEY ("for_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."questions" ADD CONSTRAINT "questions_answered_by_users_id_fk" FOREIGN KEY ("answered_by") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."reads" ADD CONSTRAINT "reads_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."reads" ADD CONSTRAINT "reads_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."task_notes" ADD CONSTRAINT "task_notes_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."task_notes" ADD CONSTRAINT "task_notes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."task_notes" ADD CONSTRAINT "task_notes_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "chats"."agents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."task_series" ADD CONSTRAINT "task_series_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."task_series" ADD CONSTRAINT "task_series_assignee_user_id_users_id_fk" FOREIGN KEY ("assignee_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."task_series" ADD CONSTRAINT "task_series_assignee_agent_id_agents_id_fk" FOREIGN KEY ("assignee_agent_id") REFERENCES "chats"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."task_series" ADD CONSTRAINT "task_series_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."task_series" ADD CONSTRAINT "task_series_created_by_agent_id_agents_id_fk" FOREIGN KEY ("created_by_agent_id") REFERENCES "chats"."agents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."tasks" ADD CONSTRAINT "tasks_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."tasks" ADD CONSTRAINT "tasks_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."tasks" ADD CONSTRAINT "tasks_assignee_agent_id_agents_id_fk" FOREIGN KEY ("assignee_agent_id") REFERENCES "chats"."agents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."tasks" ADD CONSTRAINT "tasks_created_by_agent_id_agents_id_fk" FOREIGN KEY ("created_by_agent_id") REFERENCES "chats"."agents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."tasks" ADD CONSTRAINT "tasks_series_id_task_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "chats"."task_series"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."turns" ADD CONSTRAINT "turns_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "chats"."agents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."turns" ADD CONSTRAINT "turns_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "chats"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."turns" ADD CONSTRAINT "turns_message_id_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "chats"."messages"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."turns" ADD CONSTRAINT "turns_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chats"."turns" ADD CONSTRAINT "turns_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "github_installations" ADD CONSTRAINT "github_installations_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "github_installations" ADD CONSTRAINT "github_installations_connected_by_user_id_users_id_fk" FOREIGN KEY ("connected_by_user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "github_pull_requests" ADD CONSTRAINT "github_pull_requests_repository_id_github_repositories_id_fk" FOREIGN KEY ("repository_id") REFERENCES "public"."github_repositories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "github_pull_requests" ADD CONSTRAINT "github_pull_requests_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "github_repositories" ADD CONSTRAINT "github_repositories_installation_id_github_installations_id_fk" FOREIGN KEY ("installation_id") REFERENCES "public"."github_installations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "github_repositories" ADD CONSTRAINT "github_repositories_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leaderboard_daily" ADD CONSTRAINT "leaderboard_daily_user_id_public_profiles_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."public_profiles"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leaderboard_daily_factory" ADD CONSTRAINT "leaderboard_daily_factory_user_id_public_profiles_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."public_profiles"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leaderboard_participants" ADD CONSTRAINT "leaderboard_participants_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leaderboard_participants" ADD CONSTRAINT "leaderboard_participants_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_plugin_sources" ADD CONSTRAINT "organization_plugin_sources_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_plugin_sources" ADD CONSTRAINT "organization_plugin_sources_added_by_user_id_users_id_fk" FOREIGN KEY ("added_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_plugins" ADD CONSTRAINT "organization_plugins_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_plugins" ADD CONSTRAINT "organization_plugins_source_organization_fk" FOREIGN KEY ("source_id","organization_id") REFERENCES "public"."organization_plugin_sources"("id","organization_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plugin_installs" ADD CONSTRAINT "plugin_installs_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plugin_installs" ADD CONSTRAINT "plugin_installs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plugin_installs" ADD CONSTRAINT "plugin_installs_organization_plugin_id_organization_plugins_id_fk" FOREIGN KEY ("organization_plugin_id") REFERENCES "public"."organization_plugins"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plugin_marketplaces" ADD CONSTRAINT "plugin_marketplaces_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plugin_marketplaces" ADD CONSTRAINT "plugin_marketplaces_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "handles" ADD CONSTRAINT "handles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "handles" ADD CONSTRAINT "handles_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_awards" ADD CONSTRAINT "profile_awards_user_id_public_profiles_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."public_profiles"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "public_profiles" ADD CONSTRAINT "public_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "public_profiles" ADD CONSTRAINT "public_profiles_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "public_profiles" ADD CONSTRAINT "public_profiles_handle_owner_fk" FOREIGN KEY ("handle","user_id") REFERENCES "public"."handles"("handle","user_id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "agent_commands" ADD CONSTRAINT "agent_commands_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_commands" ADD CONSTRAINT "agent_commands_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_credentials" ADD CONSTRAINT "agent_credentials_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attachments" ADD CONSTRAINT "attachments_file_id_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."files"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_events" ADD CONSTRAINT "automation_events_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_prompt_versions" ADD CONSTRAINT "automation_prompt_versions_automation_id_automations_id_fk" FOREIGN KEY ("automation_id") REFERENCES "public"."automations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_prompt_versions" ADD CONSTRAINT "automation_prompt_versions_author_user_id_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_prompt_versions" ADD CONSTRAINT "automation_prompt_versions_restored_from_version_id_fk" FOREIGN KEY ("restored_from_version_id") REFERENCES "public"."automation_prompt_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_runs" ADD CONSTRAINT "automation_runs_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_runs" ADD CONSTRAINT "automation_runs_trigger_id_automation_triggers_id_fk" FOREIGN KEY ("trigger_id") REFERENCES "public"."automation_triggers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_runs" ADD CONSTRAINT "automation_runs_event_id_automation_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."automation_events"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_runs" ADD CONSTRAINT "automation_runs_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_runs" ADD CONSTRAINT "automation_runs_chat_session_id_chat_sessions_id_fk" FOREIGN KEY ("chat_session_id") REFERENCES "public"."chat_sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_runs" ADD CONSTRAINT "automation_runs_automation_org_fk" FOREIGN KEY ("automation_id","organization_id") REFERENCES "public"."automations"("id","organization_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_triggers" ADD CONSTRAINT "automation_triggers_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automation_triggers" ADD CONSTRAINT "automation_triggers_automation_org_fk" FOREIGN KEY ("automation_id","organization_id") REFERENCES "public"."automations"("id","organization_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automations" ADD CONSTRAINT "automations_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automations" ADD CONSTRAINT "automations_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automations" ADD CONSTRAINT "automations_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "automations" ADD CONSTRAINT "automations_environment_id_environments_id_fk" FOREIGN KEY ("environment_id") REFERENCES "public"."environments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aws_marketplace_customers" ADD CONSTRAINT "aws_marketplace_customers_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aws_marketplace_customers" ADD CONSTRAINT "aws_marketplace_customers_linked_by_user_id_users_id_fk" FOREIGN KEY ("linked_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_usage_events" ADD CONSTRAINT "cloud_usage_events_boot_id_cloud_workspace_boots_id_fk" FOREIGN KEY ("boot_id") REFERENCES "public"."cloud_workspace_boots"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_target_user_id_users_id_fk" FOREIGN KEY ("target_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_target_team_id_teams_id_fk" FOREIGN KEY ("target_team_id") REFERENCES "auth"."teams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_from_project_id_task_projects_id_fk" FOREIGN KEY ("from_project_id") REFERENCES "public"."task_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_to_project_id_task_projects_id_fk" FOREIGN KEY ("to_project_id") REFERENCES "public"."task_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_linked_task_id_tasks_id_fk" FOREIGN KEY ("linked_task_id") REFERENCES "public"."tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_unlinked_task_id_tasks_id_fk" FOREIGN KEY ("unlinked_task_id") REFERENCES "public"."tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_activity" ADD CONSTRAINT "cloud_workspace_activity_suggestion_id_suggestions_id_fk" FOREIGN KEY ("suggestion_id") REFERENCES "public"."suggestions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_boots" ADD CONSTRAINT "cloud_workspace_boots_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_labels" ADD CONSTRAINT "cloud_workspace_labels_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_labels" ADD CONSTRAINT "cloud_workspace_labels_label_id_task_labels_id_fk" FOREIGN KEY ("label_id") REFERENCES "public"."task_labels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_pull_requests" ADD CONSTRAINT "cloud_workspace_pull_requests_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_pull_requests" ADD CONSTRAINT "cloud_workspace_pull_requests_repository_id_github_repositories_id_fk" FOREIGN KEY ("repository_id") REFERENCES "public"."github_repositories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_repositories" ADD CONSTRAINT "cloud_workspace_repositories_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_repositories" ADD CONSTRAINT "cloud_workspace_repositories_repository_id_github_repositories_id_fk" FOREIGN KEY ("repository_id") REFERENCES "public"."github_repositories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_shares" ADD CONSTRAINT "cloud_workspace_shares_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_shares" ADD CONSTRAINT "cloud_workspace_shares_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "auth"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_shares" ADD CONSTRAINT "cloud_workspace_shares_invitation_id_invitations_id_fk" FOREIGN KEY ("invitation_id") REFERENCES "auth"."invitations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_shares" ADD CONSTRAINT "cloud_workspace_shares_shared_by_user_id_users_id_fk" FOREIGN KEY ("shared_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_shares" ADD CONSTRAINT "cloud_workspace_shares_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_tags" ADD CONSTRAINT "cloud_workspace_tags_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_tags" ADD CONSTRAINT "cloud_workspace_tags_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_tasks" ADD CONSTRAINT "cloud_workspace_tasks_cloud_workspace_id_cloud_workspaces_id_fk" FOREIGN KEY ("cloud_workspace_id") REFERENCES "public"."cloud_workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_tasks" ADD CONSTRAINT "cloud_workspace_tasks_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspace_tasks" ADD CONSTRAINT "cloud_workspace_tasks_linked_by_user_id_users_id_fk" FOREIGN KEY ("linked_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspaces" ADD CONSTRAINT "cloud_workspaces_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspaces" ADD CONSTRAINT "cloud_workspaces_environment_id_environments_id_fk" FOREIGN KEY ("environment_id") REFERENCES "public"."environments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspaces" ADD CONSTRAINT "cloud_workspaces_project_id_task_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."task_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cloud_workspaces" ADD CONSTRAINT "cloud_workspaces_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "connections" ADD CONSTRAINT "connections_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "connections" ADD CONSTRAINT "connections_connected_by_user_id_users_id_fk" FOREIGN KEY ("connected_by_user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deal_redemptions" ADD CONSTRAINT "deal_redemptions_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environment_builds" ADD CONSTRAINT "environment_builds_environment_id_environments_id_fk" FOREIGN KEY ("environment_id") REFERENCES "public"."environments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environment_projects" ADD CONSTRAINT "environment_projects_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environment_projects" ADD CONSTRAINT "environment_projects_environment_id_environments_id_fk" FOREIGN KEY ("environment_id") REFERENCES "public"."environments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environment_repositories" ADD CONSTRAINT "environment_repositories_environment_id_environments_id_fk" FOREIGN KEY ("environment_id") REFERENCES "public"."environments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environment_repositories" ADD CONSTRAINT "environment_repositories_repository_id_github_repositories_id_fk" FOREIGN KEY ("repository_id") REFERENCES "public"."github_repositories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environment_secrets" ADD CONSTRAINT "environment_secrets_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environment_secrets" ADD CONSTRAINT "environment_secrets_environment_id_environments_id_fk" FOREIGN KEY ("environment_id") REFERENCES "public"."environments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environment_secrets" ADD CONSTRAINT "environment_secrets_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environments" ADD CONSTRAINT "environments_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environments" ADD CONSTRAINT "environments_primary_repository_id_github_repositories_id_fk" FOREIGN KEY ("primary_repository_id") REFERENCES "public"."github_repositories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "environments" ADD CONSTRAINT "environments_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "files" ADD CONSTRAINT "files_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "files" ADD CONSTRAINT "files_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "github_user_connections" ADD CONSTRAINT "github_user_connections_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_connections" ADD CONSTRAINT "integration_connections_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_connections" ADD CONSTRAINT "integration_connections_connected_by_user_id_users_id_fk" FOREIGN KEY ("connected_by_user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_comment_reads" ADD CONSTRAINT "page_comment_reads_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_comment_reads" ADD CONSTRAINT "page_comment_reads_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_comment_threads" ADD CONSTRAINT "page_comment_threads_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_comment_threads" ADD CONSTRAINT "page_comment_threads_page_version_id_page_versions_id_fk" FOREIGN KEY ("page_version_id") REFERENCES "public"."page_versions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_comment_threads" ADD CONSTRAINT "page_comment_threads_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_comment_threads" ADD CONSTRAINT "page_comment_threads_agent_activated_by_user_id_users_id_fk" FOREIGN KEY ("agent_activated_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_comment_threads" ADD CONSTRAINT "page_comment_threads_resolved_by_user_id_users_id_fk" FOREIGN KEY ("resolved_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_comments" ADD CONSTRAINT "page_comments_thread_id_page_comment_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."page_comment_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_comments" ADD CONSTRAINT "page_comments_author_user_id_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_reports" ADD CONSTRAINT "page_reports_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_reports" ADD CONSTRAINT "page_reports_reported_by_user_id_users_id_fk" FOREIGN KEY ("reported_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_reports" ADD CONSTRAINT "page_reports_reviewed_by_user_id_users_id_fk" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_shares" ADD CONSTRAINT "page_shares_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_shares" ADD CONSTRAINT "page_shares_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "auth"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_shares" ADD CONSTRAINT "page_shares_invitation_id_invitations_id_fk" FOREIGN KEY ("invitation_id") REFERENCES "auth"."invitations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_shares" ADD CONSTRAINT "page_shares_shared_by_user_id_users_id_fk" FOREIGN KEY ("shared_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_shares" ADD CONSTRAINT "page_shares_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_tool_grants" ADD CONSTRAINT "page_tool_grants_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_tool_grants" ADD CONSTRAINT "page_tool_grants_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_versions" ADD CONSTRAINT "page_versions_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_versions" ADD CONSTRAINT "page_versions_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pages" ADD CONSTRAINT "pages_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pages" ADD CONSTRAINT "pages_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pages" ADD CONSTRAINT "pages_taken_down_by_user_id_users_id_fk" FOREIGN KEY ("taken_down_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_github_repository_id_github_repositories_id_fk" FOREIGN KEY ("github_repository_id") REFERENCES "public"."github_repositories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submitted_prompts" ADD CONSTRAINT "submitted_prompts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submitted_prompts" ADD CONSTRAINT "submitted_prompts_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_reference_id_organizations_id_fk" FOREIGN KEY ("reference_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_proposed_by_user_id_users_id_fk" FOREIGN KEY ("proposed_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_automation_id_automations_id_fk" FOREIGN KEY ("automation_id") REFERENCES "public"."automations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_decided_by_user_id_users_id_fk" FOREIGN KEY ("decided_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_from_status_id_task_statuses_id_fk" FOREIGN KEY ("from_status_id") REFERENCES "public"."task_statuses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_to_status_id_task_statuses_id_fk" FOREIGN KEY ("to_status_id") REFERENCES "public"."task_statuses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_from_assignee_id_users_id_fk" FOREIGN KEY ("from_assignee_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_to_assignee_id_users_id_fk" FOREIGN KEY ("to_assignee_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_from_project_id_task_projects_id_fk" FOREIGN KEY ("from_project_id") REFERENCES "public"."task_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_to_project_id_task_projects_id_fk" FOREIGN KEY ("to_project_id") REFERENCES "public"."task_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_from_channel_id_channels_id_fk" FOREIGN KEY ("from_channel_id") REFERENCES "public"."channels"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_activity" ADD CONSTRAINT "task_activity_to_channel_id_channels_id_fk" FOREIGN KEY ("to_channel_id") REFERENCES "public"."channels"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_author_user_id_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_comments" ADD CONSTRAINT "task_comments_parent_comment_id_task_comments_id_fk" FOREIGN KEY ("parent_comment_id") REFERENCES "public"."task_comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_imports" ADD CONSTRAINT "task_imports_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_imports" ADD CONSTRAINT "task_imports_imported_by_user_id_users_id_fk" FOREIGN KEY ("imported_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_label_assignments" ADD CONSTRAINT "task_label_assignments_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_label_assignments" ADD CONSTRAINT "task_label_assignments_label_id_task_labels_id_fk" FOREIGN KEY ("label_id") REFERENCES "public"."task_labels"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_labels" ADD CONSTRAINT "task_labels_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_labels" ADD CONSTRAINT "task_labels_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "auth"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_labels" ADD CONSTRAINT "task_labels_parent_id_task_labels_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."task_labels"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_project_tasks" ADD CONSTRAINT "task_project_tasks_project_id_task_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."task_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_project_tasks" ADD CONSTRAINT "task_project_tasks_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_projects" ADD CONSTRAINT "task_projects_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_projects" ADD CONSTRAINT "task_projects_lead_user_id_users_id_fk" FOREIGN KEY ("lead_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_sequences" ADD CONSTRAINT "task_sequences_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "auth"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_sequences" ADD CONSTRAINT "task_sequences_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_statuses" ADD CONSTRAINT "task_statuses_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_status_id_task_statuses_id_fk" FOREIGN KEY ("status_id") REFERENCES "public"."task_statuses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_creator_id_users_id_fk" FOREIGN KEY ("creator_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "auth"."teams"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_identities" ADD CONSTRAINT "user_identities_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_identities" ADD CONSTRAINT "user_identities_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_clients" ADD CONSTRAINT "v2_clients_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_clients" ADD CONSTRAINT "v2_clients_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_hosts" ADD CONSTRAINT "v2_hosts_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_hosts" ADD CONSTRAINT "v2_hosts_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_projects" ADD CONSTRAINT "v2_projects_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_projects" ADD CONSTRAINT "v2_projects_github_repository_id_github_repositories_id_fk" FOREIGN KEY ("github_repository_id") REFERENCES "public"."github_repositories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_users_hosts" ADD CONSTRAINT "v2_users_hosts_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_users_hosts" ADD CONSTRAINT "v2_users_hosts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_users_hosts" ADD CONSTRAINT "v2_users_hosts_host_fk" FOREIGN KEY ("organization_id","host_id") REFERENCES "public"."v2_hosts"("organization_id","machine_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_workspaces" ADD CONSTRAINT "v2_workspaces_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_workspaces" ADD CONSTRAINT "v2_workspaces_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_workspaces" ADD CONSTRAINT "v2_workspaces_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "v2_workspaces" ADD CONSTRAINT "v2_workspaces_host_fk" FOREIGN KEY ("organization_id","host_id") REFERENCES "public"."v2_hosts"("organization_id","machine_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspace_pages" ADD CONSTRAINT "workspace_pages_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspaces" ADD CONSTRAINT "workspaces_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspaces" ADD CONSTRAINT "workspaces_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspaces" ADD CONSTRAINT "workspaces_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slack_thread_sessions" ADD CONSTRAINT "slack_thread_sessions_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "auth"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slack_thread_sessions" ADD CONSTRAINT "slack_thread_sessions_started_by_user_id_users_id_fk" FOREIGN KEY ("started_by_user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "agent_memories_agent_idx" ON "agent_memories" USING btree ("agent_id","created_at");--> statement-breakpoint
CREATE INDEX "agent_routines_agent_idx" ON "agent_routines" USING btree ("agent_id");--> statement-breakpoint
CREATE INDEX "agent_routines_due_idx" ON "agent_routines" USING btree ("next_run_at") WHERE "agent_routines"."enabled" and "agent_routines"."next_run_at" is not null;--> statement-breakpoint
CREATE INDEX "agent_routines_triggers_idx" ON "agent_routines" USING btree ("organization_id") WHERE "agent_routines"."enabled" and jsonb_array_length("agent_routines"."triggers") > 0;--> statement-breakpoint
CREATE UNIQUE INDEX "agent_sessions_dm_unique" ON "agent_sessions" USING btree ("agent_id","user_id") WHERE "agent_sessions"."kind" = 'dm';--> statement-breakpoint
CREATE UNIQUE INDEX "agent_sessions_thread_unique" ON "agent_sessions" USING btree ("agent_id","thread_root_id") WHERE "agent_sessions"."kind" = 'thread';--> statement-breakpoint
CREATE INDEX "agent_sessions_parent_idx" ON "agent_sessions" USING btree ("parent_session_id");--> statement-breakpoint
CREATE INDEX "agent_sessions_task_idx" ON "agent_sessions" USING btree ("task_id");--> statement-breakpoint
CREATE UNIQUE INDEX "agent_sessions_active_writer_per_task_unique" ON "agent_sessions" USING btree ("task_id") WHERE "agent_sessions"."task_id" is not null and "agent_sessions"."role" = 'writer' and "agent_sessions"."task_status" in ('queued', 'running');--> statement-breakpoint
CREATE INDEX "agent_turns_session_idx" ON "agent_turns" USING btree ("session_id","started_at");--> statement-breakpoint
CREATE INDEX "agent_turns_agent_status_idx" ON "agent_turns" USING btree ("agent_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "agent_turns_one_running_per_session_idx" ON "agent_turns" USING btree ("session_id") WHERE "agent_turns"."status" = 'running';--> statement-breakpoint
CREATE UNIQUE INDEX "agent_turns_prompt_idx" ON "agent_turns" USING btree ("session_id","prompt_id") WHERE "agent_turns"."prompt_id" is not null;--> statement-breakpoint
CREATE INDEX "agents_organization_idx" ON "agents" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "accounts_user_id_idx" ON "auth"."accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "apikeys_configId_idx" ON "auth"."apikeys" USING btree ("config_id");--> statement-breakpoint
CREATE INDEX "apikeys_referenceId_idx" ON "auth"."apikeys" USING btree ("reference_id");--> statement-breakpoint
CREATE INDEX "apikeys_key_idx" ON "auth"."apikeys" USING btree ("key");--> statement-breakpoint
CREATE INDEX "apikeys_organization_id_idx" ON "auth"."apikeys" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "apikeys_metadata_trgm_idx" ON "auth"."apikeys" USING gin ("metadata" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "invitations_organization_id_idx" ON "auth"."invitations" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "invitations_email_idx" ON "auth"."invitations" USING btree ("email");--> statement-breakpoint
CREATE INDEX "members_organization_id_idx" ON "auth"."members" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "members_user_id_idx" ON "auth"."members" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_slug_idx" ON "auth"."organizations" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "organizations_allowed_domains_idx" ON "auth"."organizations" USING gin ("allowed_domains");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "auth"."sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "team_members_team_id_idx" ON "auth"."team_members" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "team_members_user_id_idx" ON "auth"."team_members" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "team_members_organization_id_idx" ON "auth"."team_members" USING btree ("organization_id");--> statement-breakpoint
CREATE UNIQUE INDEX "team_members_team_user_unique" ON "auth"."team_members" USING btree ("team_id","user_id");--> statement-breakpoint
CREATE INDEX "teams_organization_id_idx" ON "auth"."teams" USING btree ("organization_id");--> statement-breakpoint
CREATE UNIQUE INDEX "teams_org_slug_unique" ON "auth"."teams" USING btree ("organization_id","slug");--> statement-breakpoint
CREATE INDEX "users_organization_ids_idx" ON "auth"."users" USING gin ("organization_ids");--> statement-breakpoint
CREATE INDEX "verifications_identifier_idx" ON "auth"."verifications" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "channel_members_actor_idx" ON "channel_members" USING btree ("actor_id");--> statement-breakpoint
CREATE UNIQUE INDEX "channel_messages_channel_seq_unique" ON "channel_messages" USING btree ("channel_id","seq");--> statement-breakpoint
CREATE INDEX "channel_messages_thread_idx" ON "channel_messages" USING btree ("thread_root_id","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "channel_messages_author_client_unique" ON "channel_messages" USING btree ("author_id","client_id") WHERE "channel_messages"."client_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "channel_thread_follows_actor_idx" ON "channel_thread_follows" USING btree ("actor_id","channel_id");--> statement-breakpoint
CREATE INDEX "channels_task_project_idx" ON "channels" USING btree ("task_project_id");--> statement-breakpoint
CREATE UNIQUE INDEX "channels_org_name_unique" ON "channels" USING btree ("organization_id",lower("name")) WHERE "channels"."archived_at" IS NULL AND "channels"."kind" = 'channel';--> statement-breakpoint
CREATE INDEX "channels_organization_idx" ON "channels" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "chat_items_session_first_seq_idx" ON "chat_items" USING btree ("session_id","first_seq");--> statement-breakpoint
CREATE INDEX "chat_items_created_by_idx" ON "chat_items" USING btree ("created_by");--> statement-breakpoint
CREATE INDEX "chat_items_search_idx" ON "chat_items" USING gin ("search");--> statement-breakpoint
CREATE INDEX "chat_transcripts_session_created_at_idx" ON "chat_transcripts" USING btree ("session_id","created_at");--> statement-breakpoint
CREATE INDEX "chat_transcripts_file_id_idx" ON "chat_transcripts" USING btree ("file_id");--> statement-breakpoint
CREATE INDEX "chat_turns_session_first_seq_idx" ON "chat_turns" USING btree ("session_id","first_seq");--> statement-breakpoint
CREATE INDEX "agent_reads_group_idx" ON "chats"."agent_reads" USING btree ("group_id");--> statement-breakpoint
CREATE UNIQUE INDEX "agents_one_personal_per_member_idx" ON "chats"."agents" USING btree ("organization_id","owner_user_id") WHERE "chats"."agents"."kind" = 'personal';--> statement-breakpoint
CREATE UNIQUE INDEX "agents_one_per_group_idx" ON "chats"."agents" USING btree ("group_id") WHERE "chats"."agents"."kind" = 'group';--> statement-breakpoint
CREATE INDEX "agents_owner_idx" ON "chats"."agents" USING btree ("owner_user_id");--> statement-breakpoint
CREATE INDEX "agents_organization_idx" ON "chats"."agents" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "agents_group_idx" ON "chats"."agents" USING btree ("group_id") WHERE "chats"."agents"."group_id" is not null;--> statement-breakpoint
CREATE INDEX "app_calls_owner_workspace_idx" ON "chats"."app_calls" USING btree ("owner_user_id","workspace_id") WHERE "chats"."app_calls"."workspace_id" is not null;--> statement-breakpoint
CREATE INDEX "app_calls_owner_created_idx" ON "chats"."app_calls" USING btree ("owner_user_id","created_at");--> statement-breakpoint
CREATE INDEX "app_calls_agent_created_idx" ON "chats"."app_calls" USING btree ("agent_id","created_at");--> statement-breakpoint
CREATE INDEX "group_agents_agent_idx" ON "chats"."group_agents" USING btree ("agent_id");--> statement-breakpoint
CREATE INDEX "group_members_user_idx" ON "chats"."group_members" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "groups_organization_idx" ON "chats"."groups" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "messages_group_created_idx" ON "chats"."messages" USING btree ("group_id","created_at");--> statement-breakpoint
CREATE INDEX "messages_file_idx" ON "chats"."messages" USING btree ("file_id") WHERE "chats"."messages"."file_id" is not null;--> statement-breakpoint
CREATE INDEX "messages_turn_idx" ON "chats"."messages" USING btree ("turn_id") WHERE "chats"."messages"."turn_id" is not null;--> statement-breakpoint
CREATE INDEX "messages_task_idx" ON "chats"."messages" USING btree ("task_id") WHERE "chats"."messages"."task_id" is not null;--> statement-breakpoint
CREATE INDEX "messages_author_agent_idx" ON "chats"."messages" USING btree ("author_agent_id") WHERE "chats"."messages"."author_agent_id" is not null;--> statement-breakpoint
CREATE INDEX "messages_question_idx" ON "chats"."messages" USING btree ("question_id") WHERE "chats"."messages"."question_id" is not null;--> statement-breakpoint
CREATE INDEX "messages_reply_to_idx" ON "chats"."messages" USING btree ("reply_to_id") WHERE "chats"."messages"."reply_to_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "messages_group_client_idx" ON "chats"."messages" USING btree ("group_id","client_id") WHERE "chats"."messages"."client_id" is not null;--> statement-breakpoint
CREATE INDEX "model_usage_organization_created_idx" ON "chats"."model_usage" USING btree ("organization_id","created_at");--> statement-breakpoint
CREATE INDEX "model_usage_user_created_idx" ON "chats"."model_usage" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "questions_turn_status_idx" ON "chats"."questions" USING btree ("turn_id","status");--> statement-breakpoint
CREATE INDEX "questions_group_idx" ON "chats"."questions" USING btree ("group_id");--> statement-breakpoint
CREATE INDEX "questions_task_idx" ON "chats"."questions" USING btree ("task_id") WHERE "chats"."questions"."task_id" is not null;--> statement-breakpoint
CREATE INDEX "reads_group_idx" ON "chats"."reads" USING btree ("group_id");--> statement-breakpoint
CREATE INDEX "task_notes_task_created_idx" ON "chats"."task_notes" USING btree ("task_id","created_at");--> statement-breakpoint
CREATE INDEX "task_series_group_idx" ON "chats"."task_series" USING btree ("group_id");--> statement-breakpoint
CREATE INDEX "tasks_group_idx" ON "chats"."tasks" USING btree ("group_id");--> statement-breakpoint
CREATE INDEX "tasks_assignee_agent_idx" ON "chats"."tasks" USING btree ("assignee_agent_id") WHERE "chats"."tasks"."assignee_agent_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "tasks_series_occurrence_idx" ON "chats"."tasks" USING btree ("series_id","occurrence_at") WHERE "chats"."tasks"."series_id" is not null;--> statement-breakpoint
CREATE INDEX "turns_agent_status_idx" ON "chats"."turns" USING btree ("agent_id","status");--> statement-breakpoint
CREATE INDEX "turns_agent_group_created_idx" ON "chats"."turns" USING btree ("agent_id","group_id","created_at");--> statement-breakpoint
CREATE INDEX "turns_task_idx" ON "chats"."turns" USING btree ("task_id") WHERE "chats"."turns"."task_id" is not null;--> statement-breakpoint
CREATE INDEX "turns_group_idx" ON "chats"."turns" USING btree ("group_id");--> statement-breakpoint
CREATE INDEX "turns_parent_idx" ON "chats"."turns" USING btree ("parent_turn_id") WHERE "chats"."turns"."parent_turn_id" is not null;--> statement-breakpoint
CREATE INDEX "turns_message_idx" ON "chats"."turns" USING btree ("message_id") WHERE "chats"."turns"."message_id" is not null;--> statement-breakpoint
CREATE INDEX "github_installations_org_id_idx" ON "github_installations" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "github_installations_installation_id_idx" ON "github_installations" USING btree ("installation_id");--> statement-breakpoint
CREATE INDEX "github_pull_requests_repository_id_idx" ON "github_pull_requests" USING btree ("repository_id");--> statement-breakpoint
CREATE INDEX "github_pull_requests_state_idx" ON "github_pull_requests" USING btree ("state");--> statement-breakpoint
CREATE INDEX "github_pull_requests_head_branch_idx" ON "github_pull_requests" USING btree ("head_branch");--> statement-breakpoint
CREATE INDEX "github_pull_requests_org_id_idx" ON "github_pull_requests" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "github_repositories_installation_id_idx" ON "github_repositories" USING btree ("installation_id");--> statement-breakpoint
CREATE INDEX "github_repositories_full_name_idx" ON "github_repositories" USING btree ("full_name");--> statement-breakpoint
CREATE INDEX "github_repositories_org_id_idx" ON "github_repositories" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "webhook_events_provider_status_idx" ON "ingest"."webhook_events" USING btree ("provider","status");--> statement-breakpoint
CREATE UNIQUE INDEX "webhook_events_provider_event_id_idx" ON "ingest"."webhook_events" USING btree ("provider","event_id");--> statement-breakpoint
CREATE INDEX "webhook_events_received_at_idx" ON "ingest"."webhook_events" USING btree ("received_at");--> statement-breakpoint
CREATE INDEX "leaderboard_daily_day_idx" ON "leaderboard_daily" USING btree ("day");--> statement-breakpoint
CREATE INDEX "leaderboard_daily_user_day_idx" ON "leaderboard_daily" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "leaderboard_daily_model_day_idx" ON "leaderboard_daily" USING btree ("model","day");--> statement-breakpoint
CREATE INDEX "leaderboard_daily_factory_day_idx" ON "leaderboard_daily_factory" USING btree ("day");--> statement-breakpoint
CREATE INDEX "leaderboard_daily_factory_user_day_idx" ON "leaderboard_daily_factory" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "leaderboard_participants_tokens_idx" ON "leaderboard_participants" USING btree ("tokens");--> statement-breakpoint
CREATE INDEX "leaderboard_participants_org_idx" ON "leaderboard_participants" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "leaderboard_participants_usd_idx" ON "leaderboard_participants" USING btree ("usd");--> statement-breakpoint
CREATE INDEX "leaderboard_participants_tier_idx" ON "leaderboard_participants" USING btree ("tier");--> statement-breakpoint
CREATE UNIQUE INDEX "organization_plugin_sources_organization_repo_path_unique" ON "organization_plugin_sources" USING btree ("organization_id","repo","path");--> statement-breakpoint
CREATE UNIQUE INDEX "organization_plugins_organization_name_unique" ON "organization_plugins" USING btree ("organization_id","name");--> statement-breakpoint
CREATE INDEX "organization_plugins_source_idx" ON "organization_plugins" USING btree ("source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "plugin_installs_user_plugin_unique" ON "plugin_installs" USING btree ("user_id","marketplace","plugin_name");--> statement-breakpoint
CREATE INDEX "plugin_installs_user_idx" ON "plugin_installs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "plugin_installs_organization_plugin_idx" ON "plugin_installs" USING btree ("organization_plugin_id");--> statement-breakpoint
CREATE UNIQUE INDEX "plugin_marketplaces_user_name_unique" ON "plugin_marketplaces" USING btree ("user_id","name");--> statement-breakpoint
CREATE INDEX "plugin_marketplaces_user_idx" ON "plugin_marketplaces" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "plugin_oauth_clients_issuer_redirect_client_unique" ON "plugin_oauth_clients" USING btree ("issuer","redirect_uri","client_id");--> statement-breakpoint
CREATE INDEX "handles_owner_type_idx" ON "handles" USING btree ("owner_type");--> statement-breakpoint
CREATE INDEX "profile_awards_user_idx" ON "profile_awards" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "profile_awards_slug_idx" ON "profile_awards" USING btree ("slug","awarded_at");--> statement-breakpoint
CREATE INDEX "public_profiles_tokens_idx" ON "public_profiles" USING btree ("tokens");--> statement-breakpoint
CREATE INDEX "public_profiles_org_idx" ON "public_profiles" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "public_profiles_usd_idx" ON "public_profiles" USING btree ("usd");--> statement-breakpoint
CREATE INDEX "public_profiles_tier_idx" ON "public_profiles" USING btree ("tier");--> statement-breakpoint
CREATE INDEX "agent_commands_user_status_idx" ON "agent_commands" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "agent_commands_target_device_status_idx" ON "agent_commands" USING btree ("target_device_id","status");--> statement-breakpoint
CREATE INDEX "agent_commands_org_created_idx" ON "agent_commands" USING btree ("organization_id","created_at");--> statement-breakpoint
CREATE INDEX "agent_credentials_user_id_idx" ON "agent_credentials" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "attachments_file_id_idx" ON "attachments" USING btree ("file_id");--> statement-breakpoint
CREATE INDEX "attachments_parent_kind_parent_id_idx" ON "attachments" USING btree ("parent_kind","parent_id");--> statement-breakpoint
CREATE UNIQUE INDEX "attachments_parent_path_unique" ON "attachments" USING btree ("parent_kind","parent_id","path") WHERE "attachments"."path" is not null;--> statement-breakpoint
CREATE INDEX "automation_events_undispatched_idx" ON "automation_events" USING btree ("received_at") WHERE "automation_events"."dispatched_at" IS NULL;--> statement-breakpoint
CREATE INDEX "automation_events_org_received_idx" ON "automation_events" USING btree ("organization_id","received_at");--> statement-breakpoint
CREATE INDEX "automation_events_resource_idx" ON "automation_events" USING btree ("resource_key");--> statement-breakpoint
CREATE INDEX "automation_events_received_at_idx" ON "automation_events" USING btree ("received_at");--> statement-breakpoint
CREATE UNIQUE INDEX "automation_prompt_versions_bucket_uniq" ON "automation_prompt_versions" USING btree ("automation_id","author_user_id","window_bucket") WHERE "automation_prompt_versions"."source" <> 'restore';--> statement-breakpoint
CREATE INDEX "automation_prompt_versions_automation_idx" ON "automation_prompt_versions" USING btree ("automation_id","updated_at");--> statement-breakpoint
CREATE UNIQUE INDEX "automation_runs_schedule_dedup_idx" ON "automation_runs" USING btree ("automation_id","scheduled_for") WHERE scheduled_for IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "automation_runs_event_dedup_idx" ON "automation_runs" USING btree ("trigger_id","event_id") WHERE event_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "automation_runs_inflight_resource_idx" ON "automation_runs" USING btree ("trigger_id","resource_key") WHERE status IN ('dispatching', 'dispatched');--> statement-breakpoint
CREATE INDEX "automation_runs_history_idx" ON "automation_runs" USING btree ("automation_id","created_at");--> statement-breakpoint
CREATE INDEX "automation_runs_org_created_idx" ON "automation_runs" USING btree ("organization_id","created_at");--> statement-breakpoint
CREATE INDEX "automation_runs_status_idx" ON "automation_runs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "automation_runs_workspace_idx" ON "automation_runs" USING btree ("v2_workspace_id");--> statement-breakpoint
CREATE INDEX "automation_runs_cloud_workspace_idx" ON "automation_runs" USING btree ("cloud_workspace_id");--> statement-breakpoint
CREATE INDEX "automation_runs_event_idx" ON "automation_runs" USING btree ("event_id");--> statement-breakpoint
CREATE INDEX "automation_triggers_dispatcher_idx" ON "automation_triggers" USING btree ("next_run_at") WHERE kind = 'schedule';--> statement-breakpoint
CREATE INDEX "automation_triggers_matcher_idx" ON "automation_triggers" USING btree ("organization_id","kind");--> statement-breakpoint
CREATE INDEX "automation_triggers_automation_idx" ON "automation_triggers" USING btree ("automation_id");--> statement-breakpoint
CREATE INDEX "automation_triggers_schedule_idx" ON "automation_triggers" USING btree ("automation_id") WHERE kind = 'schedule';--> statement-breakpoint
CREATE INDEX "automations_owner_idx" ON "automations" USING btree ("owner_user_id");--> statement-breakpoint
CREATE INDEX "automations_organization_idx" ON "automations" USING btree ("organization_id");--> statement-breakpoint
CREATE UNIQUE INDEX "aws_marketplace_customers_license_arn_unique" ON "aws_marketplace_customers" USING btree ("license_arn");--> statement-breakpoint
CREATE UNIQUE INDEX "aws_marketplace_customers_organization_id_unique" ON "aws_marketplace_customers" USING btree ("organization_id") WHERE "aws_marketplace_customers"."organization_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "aws_marketplace_customers_claim_token_hash_unique" ON "aws_marketplace_customers" USING btree ("claim_token_hash");--> statement-breakpoint
CREATE INDEX "aws_marketplace_customers_aws_account_id_idx" ON "aws_marketplace_customers" USING btree ("aws_account_id");--> statement-breakpoint
CREATE INDEX "chat_sessions_org_idx" ON "chat_sessions" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "chat_sessions_created_by_idx" ON "chat_sessions" USING btree ("created_by");--> statement-breakpoint
CREATE INDEX "chat_sessions_last_active_idx" ON "chat_sessions" USING btree ("last_active_at");--> statement-breakpoint
CREATE INDEX "cloud_usage_events_organization_id_sent_at_idx" ON "cloud_usage_events" USING btree ("organization_id","sent_at");--> statement-breakpoint
CREATE INDEX "cloud_usage_events_unsent_idx" ON "cloud_usage_events" USING btree ("created_at") WHERE "cloud_usage_events"."sent_at" is null;--> statement-breakpoint
CREATE INDEX "cloud_workspace_activity_workspace_created_idx" ON "cloud_workspace_activity" USING btree ("cloud_workspace_id","created_at");--> statement-breakpoint
CREATE INDEX "cloud_workspace_activity_linked_task_id_idx" ON "cloud_workspace_activity" USING btree ("linked_task_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_activity_unlinked_task_id_idx" ON "cloud_workspace_activity" USING btree ("unlinked_task_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_activity_target_user_id_idx" ON "cloud_workspace_activity" USING btree ("target_user_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_activity_target_team_id_idx" ON "cloud_workspace_activity" USING btree ("target_team_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_boots_cloud_workspace_id_idx" ON "cloud_workspace_boots" USING btree ("cloud_workspace_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_boots_organization_id_idx" ON "cloud_workspace_boots" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_boots_pending_usage_idx" ON "cloud_workspace_boots" USING btree ("id") WHERE "cloud_workspace_boots"."pending_usage_events" is not null;--> statement-breakpoint
CREATE INDEX "cloud_workspace_boots_open_or_locked_idx" ON "cloud_workspace_boots" USING btree ("started_at") WHERE ("cloud_workspace_boots"."stopped_at" is null or "cloud_workspace_boots"."finalized_through" is null or "cloud_workspace_boots"."finalized_through" < "cloud_workspace_boots"."stopped_at" or "cloud_workspace_boots"."lock_open");--> statement-breakpoint
CREATE INDEX "cloud_workspace_labels_label_id_idx" ON "cloud_workspace_labels" USING btree ("label_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_pull_requests_repository_id_idx" ON "cloud_workspace_pull_requests" USING btree ("repository_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_repositories_cloud_workspace_id_idx" ON "cloud_workspace_repositories" USING btree ("cloud_workspace_id");--> statement-breakpoint
CREATE UNIQUE INDEX "cloud_workspace_shares_user_unique" ON "cloud_workspace_shares" USING btree ("cloud_workspace_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "cloud_workspace_shares_team_unique" ON "cloud_workspace_shares" USING btree ("cloud_workspace_id","team_id");--> statement-breakpoint
CREATE UNIQUE INDEX "cloud_workspace_shares_invitation_unique" ON "cloud_workspace_shares" USING btree ("cloud_workspace_id","invitation_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_shares_user_id_idx" ON "cloud_workspace_shares" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_shares_team_id_idx" ON "cloud_workspace_shares" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_shares_invitation_id_idx" ON "cloud_workspace_shares" USING btree ("invitation_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_shares_shared_by_user_id_idx" ON "cloud_workspace_shares" USING btree ("shared_by_user_id");--> statement-breakpoint
CREATE INDEX "cloud_workspace_tasks_task_id_idx" ON "cloud_workspace_tasks" USING btree ("task_id");--> statement-breakpoint
CREATE INDEX "cloud_workspaces_organization_id_idx" ON "cloud_workspaces" USING btree ("organization_id");--> statement-breakpoint
CREATE UNIQUE INDEX "connections_org_connector_unique" ON "connections" USING btree ("organization_id","connector") WHERE "connections"."owner_kind" = 'org';--> statement-breakpoint
CREATE UNIQUE INDEX "connections_user_connector_unique" ON "connections" USING btree ("organization_id","connector","connected_by_user_id","external_account_id") WHERE "connections"."owner_kind" = 'user';--> statement-breakpoint
CREATE INDEX "connections_org_idx" ON "connections" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "connections_user_connector_idx" ON "connections" USING btree ("connected_by_user_id","connector") WHERE "connections"."disconnected_at" IS NULL;--> statement-breakpoint
CREATE INDEX "connections_external_account_idx" ON "connections" USING btree ("connector","external_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "deal_redemptions_source_external_id_unique" ON "deal_redemptions" USING btree ("source","external_redemption_id");--> statement-breakpoint
CREATE INDEX "deal_redemptions_email_idx" ON "deal_redemptions" USING btree ("email");--> statement-breakpoint
CREATE INDEX "desktop_notices_active_idx" ON "desktop_notices" USING btree ("active");--> statement-breakpoint
CREATE INDEX "environment_builds_environment_id_started_at_idx" ON "environment_builds" USING btree ("environment_id","started_at" desc);--> statement-breakpoint
CREATE UNIQUE INDEX "environment_builds_one_running_idx" ON "environment_builds" USING btree ("environment_id") WHERE "environment_builds"."status" = 'running';--> statement-breakpoint
CREATE INDEX "environment_projects_project_id_idx" ON "environment_projects" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "environment_repositories_environment_id_idx" ON "environment_repositories" USING btree ("environment_id");--> statement-breakpoint
CREATE INDEX "environment_secrets_environment_id_idx" ON "environment_secrets" USING btree ("environment_id");--> statement-breakpoint
CREATE INDEX "environment_secrets_organization_id_idx" ON "environment_secrets" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "environments_organization_id_idx" ON "environments" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "files_organization_id_created_at_idx" ON "files" USING btree ("organization_id","created_at" desc);--> statement-breakpoint
CREATE INDEX "files_status_created_at_idx" ON "files" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "integration_connections_org_provider_unique" ON "integration_connections" USING btree ("organization_id","provider") WHERE "integration_connections"."provider" <> 'google';--> statement-breakpoint
CREATE UNIQUE INDEX "integration_connections_google_user_unique" ON "integration_connections" USING btree ("organization_id","provider","connected_by_user_id") WHERE "integration_connections"."provider" = 'google';--> statement-breakpoint
CREATE UNIQUE INDEX "integration_connections_slack_external_org_active_unique" ON "integration_connections" USING btree ("external_org_id") WHERE "integration_connections"."provider" = 'slack' AND "integration_connections"."disconnected_at" IS NULL;--> statement-breakpoint
CREATE INDEX "integration_connections_org_idx" ON "integration_connections" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "page_comment_reads_page_id_idx" ON "page_comment_reads" USING btree ("page_id");--> statement-breakpoint
CREATE INDEX "page_comment_threads_page_id_idx" ON "page_comment_threads" USING btree ("page_id");--> statement-breakpoint
CREATE INDEX "page_comment_threads_page_version_id_idx" ON "page_comment_threads" USING btree ("page_version_id");--> statement-breakpoint
CREATE INDEX "page_comment_threads_open_idx" ON "page_comment_threads" USING btree ("page_id") WHERE resolved_at IS NULL;--> statement-breakpoint
CREATE INDEX "page_comments_thread_id_created_at_idx" ON "page_comments" USING btree ("thread_id","created_at");--> statement-breakpoint
CREATE INDEX "page_reports_status_created_at_idx" ON "page_reports" USING btree ("status","created_at" desc);--> statement-breakpoint
CREATE INDEX "page_reports_page_id_idx" ON "page_reports" USING btree ("page_id");--> statement-breakpoint
CREATE INDEX "page_reports_reporter_ip_hash_idx" ON "page_reports" USING btree ("reporter_ip_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "page_shares_user_unique" ON "page_shares" USING btree ("page_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "page_shares_team_unique" ON "page_shares" USING btree ("page_id","team_id");--> statement-breakpoint
CREATE UNIQUE INDEX "page_shares_invitation_unique" ON "page_shares" USING btree ("page_id","invitation_id");--> statement-breakpoint
CREATE INDEX "page_shares_user_id_idx" ON "page_shares" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "page_shares_team_id_idx" ON "page_shares" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "page_shares_invitation_id_idx" ON "page_shares" USING btree ("invitation_id");--> statement-breakpoint
CREATE INDEX "page_shares_shared_by_user_id_idx" ON "page_shares" USING btree ("shared_by_user_id");--> statement-breakpoint
CREATE INDEX "page_tool_grants_user_id_idx" ON "page_tool_grants" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "page_versions_page_id_idx" ON "page_versions" USING btree ("page_id");--> statement-breakpoint
CREATE UNIQUE INDEX "pages_slug_unique" ON "pages" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "pages_organization_id_created_at_id_idx" ON "pages" USING btree ("organization_id","created_at" desc,"id" desc);--> statement-breakpoint
CREATE INDEX "pages_created_by_user_id_idx" ON "pages" USING btree ("created_by_user_id");--> statement-breakpoint
CREATE INDEX "projects_organization_id_idx" ON "projects" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "submitted_prompts_user_id_idx" ON "submitted_prompts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "submitted_prompts_organization_id_idx" ON "submitted_prompts" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "submitted_prompts_created_at_idx" ON "submitted_prompts" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "subscriptions_reference_id_idx" ON "subscriptions" USING btree ("reference_id");--> statement-breakpoint
CREATE INDEX "subscriptions_stripe_customer_id_idx" ON "subscriptions" USING btree ("stripe_customer_id");--> statement-breakpoint
CREATE INDEX "subscriptions_status_idx" ON "subscriptions" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "suggestions_kind_subject_object_unique" ON "suggestions" USING btree ("kind","subject_type","subject_id","object_type","object_id");--> statement-breakpoint
CREATE INDEX "suggestions_subject_status_idx" ON "suggestions" USING btree ("subject_type","subject_id","status");--> statement-breakpoint
CREATE INDEX "suggestions_organization_id_status_idx" ON "suggestions" USING btree ("organization_id","status");--> statement-breakpoint
CREATE INDEX "task_activity_task_created_idx" ON "task_activity" USING btree ("task_id","created_at");--> statement-breakpoint
CREATE INDEX "task_activity_actor_user_id_idx" ON "task_activity" USING btree ("actor_user_id");--> statement-breakpoint
CREATE INDEX "task_activity_from_status_id_idx" ON "task_activity" USING btree ("from_status_id");--> statement-breakpoint
CREATE INDEX "task_activity_to_status_id_idx" ON "task_activity" USING btree ("to_status_id");--> statement-breakpoint
CREATE INDEX "task_activity_from_assignee_id_idx" ON "task_activity" USING btree ("from_assignee_id");--> statement-breakpoint
CREATE INDEX "task_activity_to_assignee_id_idx" ON "task_activity" USING btree ("to_assignee_id");--> statement-breakpoint
CREATE INDEX "task_activity_from_project_id_idx" ON "task_activity" USING btree ("from_project_id");--> statement-breakpoint
CREATE INDEX "task_activity_to_project_id_idx" ON "task_activity" USING btree ("to_project_id");--> statement-breakpoint
CREATE INDEX "task_activity_from_channel_id_idx" ON "task_activity" USING btree ("from_channel_id");--> statement-breakpoint
CREATE INDEX "task_activity_to_channel_id_idx" ON "task_activity" USING btree ("to_channel_id");--> statement-breakpoint
CREATE INDEX "task_comments_task_created_idx" ON "task_comments" USING btree ("task_id","created_at");--> statement-breakpoint
CREATE INDEX "task_comments_author_user_id_idx" ON "task_comments" USING btree ("author_user_id");--> statement-breakpoint
CREATE INDEX "task_comments_parent_comment_id_idx" ON "task_comments" USING btree ("parent_comment_id");--> statement-breakpoint
CREATE INDEX "task_label_assignments_label_id_idx" ON "task_label_assignments" USING btree ("label_id");--> statement-breakpoint
CREATE UNIQUE INDEX "task_labels_organization_id_name_unique" ON "task_labels" USING btree ("organization_id","name");--> statement-breakpoint
CREATE INDEX "task_project_tasks_project_id_idx" ON "task_project_tasks" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "task_projects_organization_id_idx" ON "task_projects" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "task_statuses_organization_id_idx" ON "task_statuses" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "task_statuses_type_idx" ON "task_statuses" USING btree ("type");--> statement-breakpoint
CREATE INDEX "tasks_slug_idx" ON "tasks" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "tasks_organization_id_idx" ON "tasks" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "tasks_assignee_id_idx" ON "tasks" USING btree ("assignee_id");--> statement-breakpoint
CREATE INDEX "tasks_creator_id_idx" ON "tasks" USING btree ("creator_id");--> statement-breakpoint
CREATE INDEX "tasks_status_id_idx" ON "tasks" USING btree ("status_id");--> statement-breakpoint
CREATE INDEX "tasks_created_at_idx" ON "tasks" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "user_identities_user_idx" ON "user_identities" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_identities_org_provider_idx" ON "user_identities" USING btree ("organization_id","provider");--> statement-breakpoint
CREATE INDEX "v2_clients_organization_id_idx" ON "v2_clients" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "v2_clients_user_id_idx" ON "v2_clients" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "v2_hosts_organization_id_idx" ON "v2_hosts" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "v2_projects_organization_id_idx" ON "v2_projects" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "v2_users_hosts_organization_id_idx" ON "v2_users_hosts" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "v2_users_hosts_user_id_idx" ON "v2_users_hosts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "v2_users_hosts_host_id_idx" ON "v2_users_hosts" USING btree ("host_id");--> statement-breakpoint
CREATE INDEX "v2_workspaces_project_id_idx" ON "v2_workspaces" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "v2_workspaces_organization_id_idx" ON "v2_workspaces" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "v2_workspaces_host_id_idx" ON "v2_workspaces" USING btree ("host_id");--> statement-breakpoint
CREATE INDEX "v2_workspaces_task_id_idx" ON "v2_workspaces" USING btree ("task_id");--> statement-breakpoint
CREATE UNIQUE INDEX "v2_workspaces_one_main_per_host" ON "v2_workspaces" USING btree ("project_id","host_id") WHERE "v2_workspaces"."type" = 'main';--> statement-breakpoint
CREATE UNIQUE INDEX "workspace_pages_workspace_id_entry_path_unique" ON "workspace_pages" USING btree ("workspace_id","entry_path");--> statement-breakpoint
CREATE INDEX "workspace_pages_page_id_idx" ON "workspace_pages" USING btree ("page_id");--> statement-breakpoint
CREATE INDEX "workspaces_project_id_idx" ON "workspaces" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "workspaces_organization_id_idx" ON "workspaces" USING btree ("organization_id");--> statement-breakpoint
CREATE INDEX "workspaces_type_idx" ON "workspaces" USING btree ("type");--> statement-breakpoint
CREATE VIEW "authz"."melange_tuples" AS (
		select 'agent'::text as subject_type, a.id::text as subject_id, 'member'::text as relation,
			'organization'::text as object_type, a.organization_id::text as object_id
		from public.agents a where a.archived_at is null
		union all
		select 'agent', a.id::text, 'member', 'channel', m.channel_id::text
		from public.channel_members m
		join public.agents a on a.id = m.actor_id and a.archived_at is null
		union all
		select 'organization', c.organization_id::text, 'organization', 'channel', c.id::text
		from public.channels c where c.archived_at is null
		union all
		select 'agent', s.agent_id::text, 'operator', 'cloud_workspace', s.cloud_workspace_id::text
		from public.agent_sessions s
		join public.agents a on a.id = s.agent_id and a.archived_at is null
		where s.parent_session_id is not null and s.cloud_workspace_id is not null
	);