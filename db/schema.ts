import { sql } from "drizzle-orm";
import { integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

export const articleReads = sqliteTable("article_reads", {
  slug: text("slug").primaryKey(),
  count: integer("count").notNull().default(0),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const siteEvents = sqliteTable("site_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  path: text("path").notNull(),
  label: text("label"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const demoRuns = sqliteTable("demo_runs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  demo: text("demo").notNull(),
  mode: text("mode"),
  score: integer("score"),
  latencyMs: integer("latency_ms"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const changelogEntries = sqliteTable("changelog_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  version: text("version").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const articleComments = sqliteTable("article_comments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  articleSlug: text("article_slug").notNull(),
  authorName: text("author_name").notNull(),
  authorEmail: text("author_email"),
  body: text("body").notNull(),
  parentId: integer("parent_id"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const articleLikes = sqliteTable("article_likes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  articleSlug: text("article_slug").notNull(),
  visitorToken: text("visitor_token").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({ articleVisitorUnique: unique("article_likes_article_visitor_unique").on(table.articleSlug, table.visitorToken) }));

export const articleLikeEvents = sqliteTable("article_like_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  articleSlug: text("article_slug").notNull(),
  visitorToken: text("visitor_token").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const passkeyCredentials = sqliteTable("passkey_credentials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  credentialId: text("credential_id").notNull().unique(),
  publicKey: text("public_key").notNull(),
  counter: integer("counter").notNull().default(0),
  transports: text("transports"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const authChallenges = sqliteTable("auth_challenges", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull(),
  challenge: text("challenge").notNull(),
  expiresAt: integer("expires_at").notNull(),
});

export const recoveryCodes = sqliteTable("recovery_codes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  codeHash: text("code_hash").notNull().unique(),
  usedAt: text("used_at"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const adminSettings = sqliteTable("admin_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const totpCredentials = sqliteTable("totp_credentials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  secret: text("secret").notNull(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

/** Edge-safe request buckets. Keys are short-lived and never contain raw IPs. */
export const rateLimitBuckets = sqliteTable("rate_limit_buckets", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: integer("reset_at").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

/** Redacted operational failures retained for owner-only diagnosis. */
export const errorEvents = sqliteTable("error_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  route: text("route").notNull(),
  message: text("message").notNull(),
  requestId: text("request_id"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

/** Metadata for files stored in the private R2 bucket. */
export const managedAssets = sqliteTable("managed_assets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  objectKey: text("object_key").notNull().unique(),
  contentType: text("content_type").notNull(),
  size: integer("size").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

/** Idempotent record of scheduled or manually-triggered maintenance runs. */
export const jobRuns = sqliteTable("job_runs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  job: text("job").notNull(),
  status: text("status").notNull(),
  detail: text("detail"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const contactSubmissions = sqliteTable("contact_submissions", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  role: text("role"),
  websiteUrl: text("website_url"),
  intent: text("intent").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

/** Private one-to-one chat accounts. Passwords are stored only as salted hashes. */
export const chatUsers = sqliteTable("chat_users", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  agreementVersion: text("agreement_version"),
  agreedAt: text("agreed_at"),
  uploadAgreementAt: integer("upload_agreement_at"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const chatSessions = sqliteTable("chat_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id").notNull(),
  expiresAt: integer("expires_at").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  lastSeenAt: integer("last_seen_at").notNull(),
});

export const chatConversations = sqliteTable("chat_conversations", {
  id: text("id").primaryKey(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const chatParticipants = sqliteTable("chat_participants", {
  conversationId: text("conversation_id").notNull(),
  userId: text("user_id").notNull(),
  pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
  muted: integer("muted", { mode: "boolean" }).notNull().default(false),
  archived: integer("archived", { mode: "boolean" }).notNull().default(false),
}, (table) => ({ participantKey: unique("chat_participant_key").on(table.conversationId, table.userId) }));

export const chatMessages = sqliteTable("chat_messages", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id").notNull(),
  senderId: text("sender_id").notNull(),
  body: text("body"),
  replyToId: text("reply_to_id"),
  editedAt: text("edited_at"),
  deletedAt: text("deleted_at"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const chatMessageReads = sqliteTable("chat_message_reads", {
  messageId: text("message_id").notNull(),
  userId: text("user_id").notNull(),
  readAt: text("read_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({ readKey: unique("chat_message_read_key").on(table.messageId, table.userId) }));

export const chatReactions = sqliteTable("chat_reactions", {
  messageId: text("message_id").notNull(),
  userId: text("user_id").notNull(),
  reaction: text("reaction").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({ reactionKey: unique("chat_reaction_key").on(table.messageId, table.userId, table.reaction) }));

export const chatAttachments = sqliteTable("chat_attachments", {
  id: text("id").primaryKey(),
  messageId: text("message_id").notNull(),
  objectKey: text("object_key").notNull().unique(),
  fileName: text("file_name").notNull(),
  contentType: text("content_type").notNull(),
  size: integer("size").notNull(),
  expiresAt: integer("expires_at"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const chatBlocks = sqliteTable("chat_blocks", {
  blockerId: text("blocker_id").notNull(),
  blockedId: text("blocked_id").notNull(),
}, (table) => ({ blockKey: unique("chat_block_key").on(table.blockerId, table.blockedId) }));

export const chatTyping = sqliteTable("chat_typing", {
  conversationId: text("conversation_id").notNull(),
  userId: text("user_id").notNull(),
  expiresAt: integer("expires_at").notNull(),
}, (table) => ({ typingKey: unique("chat_typing_key").on(table.conversationId, table.userId) }));

export const chatReports = sqliteTable("chat_reports", {
  id: text("id").primaryKey(),
  reporterId: text("reporter_id").notNull(),
  messageId: text("message_id"),
  reportedUserId: text("reported_user_id"),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("open"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const chatMessagePins = sqliteTable("chat_message_pins", {
  messageId: text("message_id").notNull(),
  userId: text("user_id").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({ pinKey: unique("chat_message_pin_key").on(table.messageId, table.userId) }));

export const chatPasskeys = sqliteTable("chat_passkeys", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  credentialId: text("credential_id").notNull().unique(),
  publicKey: text("public_key").notNull(),
  counter: integer("counter").notNull().default(0),
  transports: text("transports"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const chatPasskeyChallenges = sqliteTable("chat_passkey_challenges", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  kind: text("kind").notNull(),
  challenge: text("challenge").notNull(),
  expiresAt: integer("expires_at").notNull(),
});
