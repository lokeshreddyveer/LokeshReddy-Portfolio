CREATE TABLE `chat_message_pins` (`message_id` text NOT NULL, `user_id` text NOT NULL, `created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL, CONSTRAINT `chat_message_pin_key` UNIQUE(`message_id`,`user_id`));
CREATE INDEX `idx_chat_message_pins_user` ON `chat_message_pins` (`user_id`, `created_at`);
