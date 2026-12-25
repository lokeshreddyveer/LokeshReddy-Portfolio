CREATE TABLE IF NOT EXISTS `rate_limit_buckets` (
  `key` text PRIMARY KEY NOT NULL,
  `count` integer NOT NULL DEFAULT 0,
  `reset_at` integer NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `error_events` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `route` text NOT NULL,
  `message` text NOT NULL,
  `request_id` text,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `managed_assets` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `object_key` text NOT NULL UNIQUE,
  `content_type` text NOT NULL,
  `size` integer NOT NULL DEFAULT 0,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `job_runs` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `job` text NOT NULL,
  `status` text NOT NULL,
  `detail` text,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
