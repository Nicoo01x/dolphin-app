CREATE TABLE `orchestration_plans` (
	`project_id` text PRIMARY KEY NOT NULL,
	`plan_json` text NOT NULL,
	`status` text DEFAULT 'suggested' NOT NULL,
	`edited` integer DEFAULT false NOT NULL,
	`fingerprint` text NOT NULL,
	`analyzed_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `host_settings` ADD `orchestration_mode` text;