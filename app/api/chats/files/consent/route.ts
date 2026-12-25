import { chatDatabase, getChatUser, requireSameOrigin } from "@/lib/chat-auth";

export const dynamic = "force-dynamic";
function json(data: unknown, status = 200) { return Response.json(data, { status, headers: { "Cache-Control": "no-store" } }); }

export async function GET(request: Request) {
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  const row = await chatDatabase().prepare("SELECT upload_agreement_at AS agreedAt FROM chat_users WHERE id = ?").bind(user.id).first<{ agreedAt: number | null }>();
  return json({ agreed: Boolean(row?.agreedAt) });
}

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  await chatDatabase().prepare("UPDATE chat_users SET upload_agreement_at = ? WHERE id = ?").bind(Date.now(), user.id).run();
  return json({ ok: true, agreed: true });
}
