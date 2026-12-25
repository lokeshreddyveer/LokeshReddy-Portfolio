import { chatDatabase, digest, getChatUser, readChatCookie, requireSameOrigin } from "@/lib/chat-auth";

export const dynamic = "force-dynamic";
function json(data: unknown, status = 200) { return Response.json(data, { status, headers: { "Cache-Control": "no-store" } }); }

export async function GET(request: Request) {
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  const current = await digest(readChatCookie(request));
  const rows = await chatDatabase().prepare("SELECT token_hash AS tokenHash, created_at AS createdAt, last_seen_at AS lastSeenAt, expires_at AS expiresAt FROM chat_sessions WHERE user_id = ? AND expires_at > ? ORDER BY last_seen_at DESC").bind(user.id, Date.now()).all<{ tokenHash: string; createdAt: string; lastSeenAt: number; expiresAt: number }>();
  return json({ sessions: (rows.results || []).map((row) => ({ ...row, current: row.tokenHash === current })) });
}

export async function DELETE(request: Request) {
  if (!requireSameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  const body = await request.json().catch(() => ({})) as { tokenHash?: string };
  if (!body.tokenHash || !/^[a-f0-9]{64}$/.test(body.tokenHash)) return json({ error: "Invalid session." }, 400);
  await chatDatabase().prepare("DELETE FROM chat_sessions WHERE token_hash = ? AND user_id = ?").bind(body.tokenHash, user.id).run();
  return json({ ok: true });
}
