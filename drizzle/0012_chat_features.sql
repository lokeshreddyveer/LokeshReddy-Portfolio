ALTER TABLE `chat_attachments` ADD COLUMN `expires_at` integer;
CREATE TABLE `chat_passkeys` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `credential_id` text NOT NULL UNIQUE,
  `public_key` text NOT NULL,
  `counter` integer DEFAULT 0 NOT NULL,
  `transports` text,
  `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
CREATE INDEX `idx_chat_passkeys_user` ON `chat_passkeys` (`user_id`);
CREATE TABLE `chat_passkey_challenges` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text,
  `kind` text NOT NULL,
  `challenge` text NOT NULL,
  `expires_at` integer NOT NULL
);
