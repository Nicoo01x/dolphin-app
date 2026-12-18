CREATE TABLE `model_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`config_json` text DEFAULT '{}' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `host_settings` ADD `active_model_profile_id` text;--> statement-breakpoint
ALTER TABLE `projects` ADD `model_profile_id` text;