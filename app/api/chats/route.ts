import { chatDatabase, enforceChatRateLimit, getChatUser, requireSameOrigin } from "@/lib/chat-auth";
import { expireChatAttachments } from "@/lib/chat-retention";

export const dynamic = "force-dynamic";

function json(data: unknown, status = 200) { return Response.json(data, { status, headers: { "Cache-Control": "no-store" } }); }
function normalizeUserId(value: unknown) { return typeof value === "string" ? value.trim().toUpperCase() : ""; }
function validUserId(value: unknown) { const id = normalizeUserId(value); return id.length >= 3 && id.length <= 24 && /^[A-Z0-9_-]+$/.test(id); }

async function participant(conversationId: string, userId: string) {
  return chatDatabase().prepare("SELECT 1 FROM chat_participants WHERE conversation_id = ? AND user_id = ?").bind(conversationId, userId).first();
}

export async function GET(request: Request) {
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  await expireChatAttachments().catch(() => undefined);
  const rate = await enforceChatRateLimit(request, "conversation-read", 120, 60_000);
  if (!rate.allowed) return json({ error: "Too many requests. Try again shortly." }, 429);
  const url = new URL(request.url);
  const conversationId = url.searchParams.get("conversation");
  if (conversationId) {
    if (!(await participant(conversationId, user.id))) return json({ error: "Conversation not found." }, 404);
    const messages = await chatDatabase().prepare("SELECT m.id, m.sender_id AS senderId, u.user_id AS senderUserId, m.body, m.reply_to_id AS replyToId, m.edited_at AS editedAt, m.deleted_at AS deletedAt, m.created_at AS createdAt, (SELECT COUNT(*) FROM chat_message_reads r WHERE r.message_id = m.id AND r.user_id != ?) AS readCount, (SELECT COUNT(*) FROM chat_message_pins p WHERE p.message_id = m.id AND p.user_id = ?) AS pinned, (SELECT json_group_array(json_object('reaction', r.reaction, 'userId', u2.user_id)) FROM chat_reactions r JOIN chat_users u2 ON u2.id = r.user_id WHERE r.message_id = m.id) AS reactions, (SELECT json_group_array(json_object('id', a.id, 'fileName', a.file_name, 'contentType', a.content_type, 'size', a.size, 'expiresAt', a.expires_at)) FROM chat_attachments a WHERE a.message_id = m.id AND (a.expires_at IS NULL OR a.expires_at > ?)) AS attachments FROM chat_messages m JOIN chat_users u ON u.id = m.sender_id WHERE m.conversation_id = ? ORDER BY m.created_at ASC LIMIT 500").bind(user.id, user.id, Date.now(), conversationId).all();
    await chatDatabase().prepare("INSERT OR IGNORE INTO chat_message_reads (message_id, user_id) SELECT id, ? FROM chat_messages WHERE conversation_id = ? AND sender_id != ?").bind(user.id, conversationId, user.id).run();
    const typing = await chatDatabase().prepare("SELECT u.user_id AS userId FROM chat_typing t JOIN chat_users u ON u.id = t.user_id WHERE t.conversation_id = ? AND t.user_id != ? AND t.expires_at > ? LIMIT 1").bind(conversationId, user.id, Date.now()).first<{ userId: string }>();
    return json({ messages: messages.results || [], typingUserId: typing?.userId || null });
  }
  const now = Date.now();
  const rows = await chatDatabase().prepare("SELECT c.id, c.updated_at AS updatedAt, p2u.user_id AS otherUserId, (SELECT body FROM chat_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS preview, (SELECT created_at FROM chat_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS lastMessageAt, (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id AND m.sender_id != ? AND NOT EXISTS (SELECT 1 FROM chat_message_reads r WHERE r.message_id = m.id AND r.user_id = ?)) AS unreadCount, CASE WHEN COALESCE((SELECT MAX(s.last_seen_at) FROM chat_sessions s WHERE s.user_id = p2.user_id AND s.expires_at > ?), 0) >= ? THEN 'online' WHEN COALESCE((SELECT MAX(s.last_seen_at) FROM chat_sessions s WHERE s.user_id = p2.user_id AND s.expires_at > ?), 0) >= ? THEN 'away' ELSE 'offline' END AS presence, p.pinned, p.muted, p.archived FROM chat_conversations c JOIN chat_participants p ON p.conversation_id = c.id AND p.user_id = ? JOIN chat_participants p2 ON p2.conversation_id = c.id AND p2.user_id != ? JOIN chat_users p2u ON p2u.id = p2.user_id ORDER BY p.pinned DESC, c.updated_at DESC").bind(user.id, user.id, now, now - 120_000, now, now - 1_800_000, user.id, user.id).all();
  const blocked = await chatDatabase().prepare("SELECT u.user_id AS userId FROM chat_blocks b JOIN chat_users u ON u.id = b.blocked_id WHERE b.blocker_id = ? ORDER BY u.user_id").bind(user.id).all<{ userId: string }>();
  return json({ conversations: rows.results || [], userId: user.userId, blockedUsers: blocked.results || [] });
}

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  const rate = await enforceChatRateLimit(request, "conversation-write", 30);
  if (!rate.allowed) return json({ error: "Too many requests. Try again shortly." }, 429);
  const body = await request.json().catch(() => ({})) as { targetUserId?: string; action?: string; conversationId?: string; value?: boolean; setting?: string; reason?: string; messageId?: string };
  if (body.action === "setting" && body.conversationId && typeof body.value === "boolean" && ["pinned", "muted", "archived"].includes(body.setting || "")) {
    if (!(await participant(body.conversationId, user.id))) return json({ error: "Conversation not found." }, 404);
    const field = body.setting;
    await chatDatabase().prepare(`UPDATE chat_participants SET ${field} = ? WHERE conversation_id = ? AND user_id = ?`).bind(body.value ? 1 : 0, body.conversationId, user.id).run();
    return json({ ok: true });
  }
  if ((body.action === "block" || body.action === "unblock") && body.targetUserId) {
    const target = await chatDatabase().prepare("SELECT id FROM chat_users WHERE user_id = ?").bind(normalizeUserId(body.targetUserId)).first<{ id: string }>();
    if (!target) return json({ error: "User not found." }, 404);
    if (body.action === "unblock") await chatDatabase().prepare("DELETE FROM chat_blocks WHERE blocker_id = ? AND blocked_id = ?").bind(user.id, target.id).run();
    else await chatDatabase().prepare("INSERT OR IGNORE INTO chat_blocks (blocker_id, blocked_id) VALUES (?, ?)").bind(user.id, target.id).run();
    return json({ ok: true });
  }
  if (body.action === "blocked-list") {
    const blocked = await chatDatabase().prepare("SELECT u.user_id AS userId FROM chat_blocks b JOIN chat_users u ON u.id = b.blocked_id WHERE b.blocker_id = ? ORDER BY u.user_id").bind(user.id).all<{ userId: string }>();
    return json({ blockedUsers: blocked.results || [] });
  }
  if (body.action === "report") {
    await chatDatabase().prepare("INSERT INTO chat_reports (id, reporter_id, message_id, reported_user_id, reason) VALUES (?, ?, ?, ?, ?)").bind(crypto.randomUUID(), user.id, body.messageId || null, body.targetUserId || null, typeof body.reason === "string" ? body.reason.slice(0, 240) : "Unspecified").run();
    return json({ ok: true });
  }
  const target = typeof body.targetUserId === "string" ? body.targetUserId.trim().toUpperCase() : "";
  if (!validUserId(target) || target === user.userId) return json({ error: "Enter another person’s exact User ID." }, 400);
  const other = await chatDatabase().prepare("SELECT id, user_id AS userId FROM chat_users WHERE user_id = ?").bind(target).first<{ id: string; userId: string }>();
  if (!other) return json({ error: "That User ID does not exist." }, 404);
  const blocked = await chatDatabase().prepare("SELECT 1 FROM chat_blocks WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)").bind(user.id, other.id, other.id, user.id).first();
  if (blocked) return json({ error: "This conversation is unavailable." }, 403);
  const existing = await chatDatabase().prepare("SELECT c.id FROM chat_conversations c JOIN chat_participants p ON p.conversation_id = c.id AND p.user_id = ? JOIN chat_participants p2 ON p2.conversation_id = c.id AND p2.user_id = ? LIMIT 1").bind(user.id, other.id).first<{ id: string }>();
  if (existing) return json({ conversationId: existing.id, userId: other.userId });
  const conversationId = crypto.randomUUID();
  await chatDatabase().batch([
    chatDatabase().prepare("INSERT INTO chat_conversations (id) VALUES (?)").bind(conversationId),
    chatDatabase().prepare("INSERT INTO chat_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)").bind(conversationId, user.id, conversationId, other.id),
  ]);
  return json({ conversationId, userId: other.userId }, 201);
}

export async function DELETE(request: Request) {
  if (!requireSameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  const conversationId = new URL(request.url).searchParams.get("conversation") || "";
  if (!(await participant(conversationId, user.id))) return json({ error: "Conversation not found." }, 404);
  const objects = await chatDatabase().prepare("SELECT a.object_key AS objectKey FROM chat_attachments a JOIN chat_messages m ON m.id = a.message_id WHERE m.conversation_id = ?").bind(conversationId).all<{ objectKey: string }>();
  const { env } = await import("cloudflare:workers");
  const bucket = (env as unknown as { BUCKET?: R2Bucket }).BUCKET;
  if (bucket) await Promise.all((objects.results || []).map((row) => bucket.delete(row.objectKey)));
  await chatDatabase().batch([
    chatDatabase().prepare("DELETE FROM chat_attachments WHERE message_id IN (SELECT id FROM chat_messages WHERE conversation_id = ?)").bind(conversationId),
    chatDatabase().prepare("DELETE FROM chat_message_reads WHERE message_id IN (SELECT id FROM chat_messages WHERE conversation_id = ?)").bind(conversationId),
    chatDatabase().prepare("DELETE FROM chat_message_pins WHERE message_id IN (SELECT id FROM chat_messages WHERE conversation_id = ?)").bind(conversationId),
    chatDatabase().prepare("DELETE FROM chat_reactions WHERE message_id IN (SELECT id FROM chat_messages WHERE conversation_id = ?)").bind(conversationId),
    chatDatabase().prepare("DELETE FROM chat_messages WHERE conversation_id = ?").bind(conversationId),
    chatDatabase().prepare("DELETE FROM chat_typing WHERE conversation_id = ?").bind(conversationId),
    chatDatabase().prepare("DELETE FROM chat_participants WHERE conversation_id = ?").bind(conversationId),
    chatDatabase().prepare("DELETE FROM chat_conversations WHERE id = ?").bind(conversationId),
  ]);
  return json({ ok: true });
}
