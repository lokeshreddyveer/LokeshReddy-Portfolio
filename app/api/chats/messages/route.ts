import { env } from "cloudflare:workers";
import { chatDatabase, enforceChatRateLimit, getChatUser, requireSameOrigin } from "@/lib/chat-auth";

export const dynamic = "force-dynamic";
const MAX_BODY = 5000;
function json(data: unknown, status = 200) { return Response.json(data, { status, headers: { "Cache-Control": "no-store" } }); }

async function owns(conversationId: string, userId: string) { return Boolean(await chatDatabase().prepare("SELECT 1 FROM chat_participants WHERE conversation_id = ? AND user_id = ?").bind(conversationId, userId).first()); }

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  const body = await request.json().catch(() => ({})) as { conversationId?: string; body?: string; replyToId?: string; action?: string; active?: boolean; messageId?: string; reaction?: string };
  const conversationId = body.conversationId || "";
  if (!(await owns(conversationId, user.id))) return json({ error: "Conversation not found." }, 404);
  if (body.action === "typing") {
    const typingRate = await enforceChatRateLimit(request, "typing", 30, 60_000);
    if (!typingRate.allowed) return json({ error: "Typing updates are temporarily limited." }, 429);
    if (body.active === false) {
      await chatDatabase().prepare("DELETE FROM chat_typing WHERE conversation_id = ? AND user_id = ?").bind(conversationId, user.id).run();
      return json({ ok: true });
    }
    await chatDatabase().prepare("INSERT INTO chat_typing (conversation_id, user_id, expires_at) VALUES (?, ?, ?) ON CONFLICT(conversation_id, user_id) DO UPDATE SET expires_at = excluded.expires_at").bind(conversationId, user.id, Date.now() + 4000).run();
    return json({ ok: true });
  }
  const rate = await enforceChatRateLimit(request, "messages", 60, 60_000);
  if (!rate.allowed) return json({ error: "You are sending messages too quickly." }, 429);
  if (body.action === "react" && body.messageId && typeof body.reaction === "string" && /^.{1,8}$/u.test(body.reaction)) {
    await chatDatabase().prepare("INSERT OR IGNORE INTO chat_reactions (message_id, user_id, reaction) SELECT ?, ?, ? WHERE EXISTS (SELECT 1 FROM chat_messages WHERE id = ? AND conversation_id = ?)").bind(body.messageId, user.id, body.reaction, body.messageId, conversationId).run();
    return json({ ok: true });
  }
  if (body.action === "unreact" && body.messageId && typeof body.reaction === "string") {
    await chatDatabase().prepare("DELETE FROM chat_reactions WHERE message_id = ? AND user_id = ? AND reaction = ?").bind(body.messageId, user.id, body.reaction).run();
    return json({ ok: true });
  }
  if ((body.action === "pin" || body.action === "unpin") && body.messageId) {
    if (body.action === "pin") await chatDatabase().prepare("INSERT OR IGNORE INTO chat_message_pins (message_id, user_id) SELECT ?, ? WHERE EXISTS (SELECT 1 FROM chat_messages WHERE id = ? AND conversation_id = ?)").bind(body.messageId, user.id, body.messageId, conversationId).run();
    else await chatDatabase().prepare("DELETE FROM chat_message_pins WHERE message_id = ? AND user_id = ?").bind(body.messageId, user.id).run();
    return json({ ok: true });
  }
  if (body.action === "edit" && body.messageId && typeof body.body === "string" && body.body.trim().length <= MAX_BODY) {
    await chatDatabase().prepare("UPDATE chat_messages SET body = ?, edited_at = ? WHERE id = ? AND sender_id = ? AND conversation_id = ? AND deleted_at IS NULL").bind(body.body.trim(), new Date().toISOString(), body.messageId, user.id, conversationId).run();
    return json({ ok: true });
  }
  if (body.action === "delete" && body.messageId) {
    const attachments = await chatDatabase().prepare("SELECT object_key AS objectKey FROM chat_attachments WHERE message_id = ?").bind(body.messageId).all<{ objectKey: string }>();
    const bucket = (env as unknown as { BUCKET?: R2Bucket }).BUCKET;
    if (bucket) await Promise.all((attachments.results || []).map((row) => bucket.delete(row.objectKey)));
    await chatDatabase().batch([
      chatDatabase().prepare("DELETE FROM chat_attachments WHERE message_id = ? AND EXISTS (SELECT 1 FROM chat_messages WHERE id = ? AND sender_id = ?)").bind(body.messageId, body.messageId, user.id),
      chatDatabase().prepare("DELETE FROM chat_reactions WHERE message_id = ?").bind(body.messageId),
      chatDatabase().prepare("DELETE FROM chat_message_pins WHERE message_id = ?").bind(body.messageId),
      chatDatabase().prepare("UPDATE chat_messages SET body = NULL, deleted_at = ? WHERE id = ? AND sender_id = ? AND conversation_id = ?").bind(new Date().toISOString(), body.messageId, user.id, conversationId),
    ]);
    return json({ ok: true });
  }
  const text = typeof body.body === "string" ? body.body.trim() : "";
  if (!text || text.length > MAX_BODY) return json({ error: "Messages must contain 1–5,000 characters." }, 400);
  const id = crypto.randomUUID();
  await chatDatabase().batch([
    chatDatabase().prepare("INSERT INTO chat_messages (id, conversation_id, sender_id, body, reply_to_id) VALUES (?, ?, ?, ?, ?)").bind(id, conversationId, user.id, text, body.replyToId || null),
    chatDatabase().prepare("UPDATE chat_conversations SET updated_at = ? WHERE id = ?").bind(new Date().toISOString(), conversationId),
  ]);
  return json({ ok: true, id });
}
