CREATE TABLE IF NOT EXISTS `totp_credentials` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `secret` text NOT NULL,
  `enabled` integer NOT NULL DEFAULT 0,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
