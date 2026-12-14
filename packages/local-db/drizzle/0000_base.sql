CREATE TABLE `browser_history` (
	`id` text PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`favicon_url` text,
	`last_visited_at` integer NOT NULL,
	`visit_count` integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `browser_history_url_unique` ON `browser_history` (`url`);--> statement-breakpoint
CREATE INDEX `browser_history_url_idx` ON `browser_history` (`url`);--> statement-breakpoint
CREATE INDEX `browser_history_last_visited_at_idx` ON `browser_history` (`last_visited_at`);--> statement-breakpoint
CREATE TABLE `downloads` (
	`id` text PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`filename` text NOT NULL,
	`save_path` text NOT NULL,
	`mime_type` text,
	`total_bytes` integer,
	`received_bytes` integer DEFAULT 0 NOT NULL,
	`state` text NOT NULL,
	`started_at` integer NOT NULL,
	`completed_at` integer
);
--> statement-breakpoint
CREATE INDEX `downloads_started_at_idx` ON `downloads` (`started_at`);--> statement-breakpoint
CREATE TABLE `organization_members` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`user_id` text NOT NULL,
	`role` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `organization_members_organization_id_idx` ON `organization_members` (`organization_id`);--> statement-breakpoint
CREATE INDEX `organization_members_user_id_idx` ON `organization_members` (`user_id`);--> statement-breakpoint
CREATE TABLE `organizations` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`github_org` text,
	`avatar_url` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `organizations_slug_unique` ON `organizations` (`slug`);--> statement-breakpoint
CREATE INDEX `organizations_slug_idx` ON `organizations` (`slug`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`main_repo_path` text NOT NULL,
	`name` text NOT NULL,
	`color` text NOT NULL,
	`tab_order` integer,
	`last_opened_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`config_toast_dismissed` integer,
	`default_branch` text,
	`workspace_base_branch` text,
	`github_owner` text,
	`branch_prefix_mode` text,
	`branch_prefix_custom` text,
	`worktree_base_dir` text,
	`hide_image` integer,
	`icon_url` text,
	`neon_project_id` text,
	`default_app` text
);
--> statement-breakpoint
CREATE INDEX `projects_main_repo_path_idx` ON `projects` (`main_repo_path`);--> statement-breakpoint
CREATE INDEX `projects_last_opened_at_idx` ON `projects` (`last_opened_at`);--> statement-breakpoint
CREATE TABLE `screenshots` (
	`id` text PRIMARY KEY NOT NULL,
	`url` text,
	`device_key` text,
	`filename` text NOT NULL,
	`save_path` text NOT NULL,
	`width` integer NOT NULL,
	`height` integer NOT NULL,
	`thumbnail` text NOT NULL,
	`captured_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `screenshots_captured_at_idx` ON `screenshots` (`captured_at`);--> statement-breakpoint
CREATE INDEX `screenshots_device_key_captured_at_idx` ON `screenshots` (`device_key`,`captured_at`);--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`last_active_workspace_id` text,
	`terminal_presets` text,
	`terminal_presets_initialized` integer,
	`agent_preset_overrides` text,
	`agent_custom_definitions` text,
	`agent_preset_permissions_migrated_at` integer,
	`selected_ringtone_id` text,
	`language` text,
	`active_organization_id` text,
	`confirm_on_quit` integer,
	`terminal_link_behavior` text,
	`persist_terminal` integer DEFAULT true,
	`auto_apply_default_preset` integer,
	`wait_for_setup_before_agent` integer,
	`branch_prefix_mode` text,
	`branch_prefix_custom` text,
	`notification_sounds_muted` integer,
	`notification_volume` integer,
	`delete_local_branch` integer,
	`file_open_mode` text,
	`file_auto_save` text,
	`show_presets_bar` integer,
	`use_compact_terminal_add_button` integer,
	`terminal_font_family` text,
	`terminal_font_size` integer,
	`terminal_line_height` real,
	`terminal_letter_spacing` real,
	`terminal_font_weight` integer,
	`terminal_ligatures` integer,
	`terminal_minimum_contrast` real,
	`terminal_cursor_style` text,
	`terminal_cursor_blink` integer,
	`terminal_parked_runtime_cap` integer,
	`terminal_copy_on_select` integer,
	`editor_font_family` text,
	`editor_font_size` integer,
	`editor_line_height` real,
	`editor_letter_spacing` real,
	`editor_font_weight` integer,
	`editor_ligatures` integer,
	`show_resource_monitor` integer,
	`show_usage_in_sidebar` integer,
	`worktree_base_dir` text,
	`open_links_in_app` integer,
	`browser_homepage_url` text,
	`default_editor` text,
	`expose_host_service_via_relay` integer,
	`disabled_agent_hooks` text,
	`installed_plugins` text,
	`disabled_skills` text,
	`browser_pinned_extensions` text
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`status` text NOT NULL,
	`status_color` text,
	`status_type` text,
	`status_position` integer,
	`priority` text NOT NULL,
	`organization_id` text NOT NULL,
	`repository_id` text,
	`assignee_id` text,
	`creator_id` text NOT NULL,
	`estimate` integer,
	`due_date` text,
	`labels` text,
	`branch` text,
	`pr_url` text,
	`external_provider` text,
	`external_id` text,
	`external_key` text,
	`external_url` text,
	`last_synced_at` text,
	`sync_error` text,
	`started_at` text,
	`completed_at` text,
	`deleted_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`assignee_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`creator_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tasks_slug_unique` ON `tasks` (`slug`);--> statement-breakpoint
CREATE INDEX `tasks_slug_idx` ON `tasks` (`slug`);--> statement-breakpoint
CREATE INDEX `tasks_organization_id_idx` ON `tasks` (`organization_id`);--> statement-breakpoint
CREATE INDEX `tasks_assignee_id_idx` ON `tasks` (`assignee_id`);--> statement-breakpoint
CREATE INDEX `tasks_status_idx` ON `tasks` (`status`);--> statement-breakpoint
CREATE INDEX `tasks_created_at_idx` ON `tasks` (`created_at`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`avatar_url` text,
	`deleted_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE INDEX `users_email_idx` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `v1_migration_state` (
	`v1_id` text NOT NULL,
	`kind` text NOT NULL,
	`v2_id` text,
	`organization_id` text NOT NULL,
	`status` text NOT NULL,
	`reason` text,
	`migrated_at` integer NOT NULL,
	PRIMARY KEY(`organization_id`, `v1_id`, `kind`)
);
--> statement-breakpoint
CREATE INDEX `v1_migration_state_v2_id_idx` ON `v1_migration_state` (`v2_id`);--> statement-breakpoint
CREATE TABLE `workspace_sections` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`name` text NOT NULL,
	`tab_order` integer NOT NULL,
	`is_collapsed` integer DEFAULT false,
	`color` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `workspace_sections_project_id_idx` ON `workspace_sections` (`project_id`);--> statement-breakpoint
CREATE TABLE `workspaces` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`worktree_id` text,
	`type` text NOT NULL,
	`branch` text NOT NULL,
	`name` text NOT NULL,
	`tab_order` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`last_opened_at` integer NOT NULL,
	`is_unread` integer DEFAULT false,
	`is_unnamed` integer DEFAULT false,
	`deleting_at` integer,
	`port_base` integer,
	`section_id` text,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`worktree_id`) REFERENCES `worktrees`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`section_id`) REFERENCES `workspace_sections`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `workspaces_project_id_idx` ON `workspaces` (`project_id`);--> statement-breakpoint
CREATE INDEX `workspaces_worktree_id_idx` ON `workspaces` (`worktree_id`);--> statement-breakpoint
CREATE INDEX `workspaces_last_opened_at_idx` ON `workspaces` (`last_opened_at`);--> statement-breakpoint
CREATE INDEX `workspaces_section_id_idx` ON `workspaces` (`section_id`);--> statement-breakpoint
CREATE TABLE `worktrees` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`path` text NOT NULL,
	`branch` text NOT NULL,
	`base_branch` text,
	`created_at` integer NOT NULL,
	`git_status` text,
	`github_status` text,
	`created_by_dolphin` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `worktrees_project_id_idx` ON `worktrees` (`project_id`);--> statement-breakpoint
CREATE INDEX `worktrees_branch_idx` ON `worktrees` (`branch`);--> statement-breakpoint
-- One branch workspace per project. Drizzle cannot express a partial index,
-- so it lives only here (it came from the old migration 0006).
CREATE UNIQUE INDEX IF NOT EXISTS `workspaces_unique_branch_per_project` ON `workspaces` (`project_id`) WHERE `type` = 'branch';