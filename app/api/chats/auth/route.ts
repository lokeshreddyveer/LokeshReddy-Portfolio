import { env } from "cloudflare:workers";
import { chatDatabase, clearChatSession, createChatSession, enforceChatRateLimit, generateUserId, getChatUser, hashPassword, requireSameOrigin, verifyPassword } from "@/lib/chat-auth";

export const dynamic = "force-dynamic";

function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

const AGREEMENT_VERSION = "2026-09-23";
const RESERVED_IDS = new Set(["ADMIN", "SYSTEM", "SUPPORT", "HELP", "CHAT", "DELETED", "NULL", "UNDEFINED"]);

function normalizeUserId(value: unknown) { return typeof value === "string" ? value.trim().toUpperCase() : ""; }
function validUserId(value: unknown) {
  const normalized = normalizeUserId(value);
  return normalized.length >= 3 && normalized.length <= 24 && /^[A-Z0-9_-]+$/.test(normalized) && !RESERVED_IDS.has(normalized);
}

function validPassword(value: unknown) {
  return typeof value === "string" && value.length >= 10 && value.length <= 200;
}

export async function GET(request: Request) {
  const user = await getChatUser(request);
  return json({ authenticated: Boolean(user), userId: user?.userId || null });
}

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const rate = await enforceChatRateLimit(request, "auth", 12, 15 * 60_000);
  if (!rate.allowed) return json({ error: "Too many attempts. Try again later." }, 429, { "Retry-After": String(rate.retryAfter) });
  const body = await request.json().catch(() => ({})) as { action?: string; userId?: string; password?: string; currentPassword?: string; understood?: boolean; agreed?: boolean; mode?: "custom" | "generated" };
  const action = body.action || "login";
  if (action === "logout") return new Response(null, { status: 204, headers: { "Set-Cookie": await clearChatSession(request), "Cache-Control": "no-store" } });
  if (action === "availability") {
    const requested = normalizeUserId(body.userId);
    if (!validUserId(requested)) return json({ available: false, error: "Use 3–24 letters, numbers, hyphens, or underscores." });
    const exists = await chatDatabase().prepare("SELECT 1 FROM chat_users WHERE user_id = ?").bind(requested).first();
    return json({ available: !exists, userId: requested });
  }
  const password = typeof body.password === "string" ? body.password : "";
  if (action !== "change-password" && !validPassword(password)) return json({ error: "Use a password between 10 and 200 characters." }, 400);
  if (action === "change-password" && !validPassword(password)) return json({ error: "Use a new password between 10 and 200 characters." }, 400);

  if (action === "signup") {
    if (body.understood !== true) return json({ error: "Confirm that passwords cannot be recovered." }, 400);
    if (body.agreed !== true) return json({ error: "Agree to the Chat Privacy Notice and Terms first." }, 400);
    let userId = body.mode === "custom" ? normalizeUserId(body.userId) : generateUserId();
    if (body.mode === "custom" && !validUserId(userId)) return json({ error: "Use 3–24 letters, numbers, hyphens, or underscores." }, 400);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const exists = await chatDatabase().prepare("SELECT id FROM chat_users WHERE user_id = ?").bind(userId).first();
      if (!exists) break;
      if (body.mode === "custom") return json({ error: "That User ID is already taken." }, 409);
      userId = generateUserId();
    }
    const id = crypto.randomUUID();
    await chatDatabase().prepare("INSERT INTO chat_users (id, user_id, password_hash, agreement_version, agreed_at) VALUES (?, ?, ?, ?, ?)").bind(id, userId, await hashPassword(password), AGREEMENT_VERSION, new Date().toISOString()).run();
    return json({ ok: true, userId }, 201, { "Set-Cookie": await createChatSession(id) });
  }

  if (action === "change-password") {
    const current = await getChatUser(request);
    if (!current) return json({ error: "Sign in required." }, 401);
    if (!validPassword(body.currentPassword) || !(await verifyPassword(body.currentPassword || "", (await chatDatabase().prepare("SELECT password_hash AS passwordHash FROM chat_users WHERE id = ?").bind(current.id).first<{ passwordHash: string }>())?.passwordHash || ""))) return json({ error: "Current password is incorrect." }, 401);
    await chatDatabase().prepare("UPDATE chat_users SET password_hash = ? WHERE id = ?").bind(await hashPassword(password), current.id).run();
    return json({ ok: true });
  }

  if (!validUserId(body.userId)) return json({ error: "Enter a valid User ID." }, 400);
  const requestedUserId = normalizeUserId(body.userId);
  const row = await chatDatabase().prepare("SELECT id, user_id AS userId, password_hash AS passwordHash FROM chat_users WHERE user_id = ?").bind(requestedUserId).first<{ id: string; userId: string; passwordHash: string }>();
  if (!row || !(await verifyPassword(password, row.passwordHash))) return json({ error: "User ID or password is incorrect." }, 401);
  return json({ ok: true, userId: row.userId }, 200, { "Set-Cookie": await createChatSession(row.id) });
}

export async function DELETE(request: Request) {
  if (!requireSameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const user = await getChatUser(request);
  if (!user) return json({ error: "Not signed in." }, 401);
  const body = await request.json().catch(() => ({})) as { password?: string };
  const row = await chatDatabase().prepare("SELECT password_hash AS passwordHash FROM chat_users WHERE id = ?").bind(user.id).first<{ passwordHash: string }>();
  if (!row || typeof body.password !== "string" || !(await verifyPassword(body.password, row.passwordHash))) return json({ error: "Password confirmation failed." }, 401);
  const attachments = await chatDatabase().prepare("SELECT a.object_key AS objectKey FROM chat_attachments a JOIN chat_messages m ON m.id = a.message_id JOIN chat_participants p ON p.conversation_id = m.conversation_id WHERE p.user_id = ?").bind(user.id).all<{ objectKey: string }>();
  const bucket = (env as unknown as { BUCKET?: R2Bucket }).BUCKET;
  if (bucket) await Promise.all((attachments.results || []).map((row) => bucket.delete(row.objectKey)));
  await chatDatabase().batch([
    chatDatabase().prepare("DELETE FROM chat_attachments WHERE message_id IN (SELECT m.id FROM chat_messages m JOIN chat_participants p ON p.conversation_id = m.conversation_id WHERE p.user_id = ?)").bind(user.id),
    chatDatabase().prepare("DELETE FROM chat_message_reads WHERE message_id IN (SELECT m.id FROM chat_messages m JOIN chat_participants p ON p.conversation_id = m.conversation_id WHERE p.user_id = ?)").bind(user.id),
    chatDatabase().prepare("DELETE FROM chat_message_pins WHERE message_id IN (SELECT m.id FROM chat_messages m JOIN chat_participants p ON p.conversation_id = m.conversation_id WHERE p.user_id = ?)").bind(user.id),
    chatDatabase().prepare("DELETE FROM chat_reactions WHERE message_id IN (SELECT m.id FROM chat_messages m JOIN chat_participants p ON p.conversation_id = m.conversation_id WHERE p.user_id = ?)").bind(user.id),
    chatDatabase().prepare("DELETE FROM chat_messages WHERE conversation_id IN (SELECT conversation_id FROM chat_participants WHERE user_id = ?)").bind(user.id),
    chatDatabase().prepare("DELETE FROM chat_participants WHERE user_id = ?").bind(user.id),
    chatDatabase().prepare("DELETE FROM chat_conversations WHERE id NOT IN (SELECT conversation_id FROM chat_participants)").bind(),
    chatDatabase().prepare("DELETE FROM chat_blocks WHERE blocker_id = ? OR blocked_id = ?").bind(user.id, user.id),
    chatDatabase().prepare("DELETE FROM chat_sessions WHERE user_id = ?").bind(user.id),
    chatDatabase().prepare("DELETE FROM chat_users WHERE id = ?").bind(user.id),
  ]);
  return new Response(null, { status: 204, headers: { "Set-Cookie": await clearChatSession(request), "Cache-Control": "no-store" } });
}
