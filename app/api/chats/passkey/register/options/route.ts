import { generateRegistrationOptions } from "@simplewebauthn/server";
import { chatDatabase, getChatUser, requireSameOrigin } from "@/lib/chat-auth";
import { randomId, rpId } from "@/lib/passkeys";

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const user = await getChatUser(request);
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  const existing = await chatDatabase().prepare("SELECT credential_id AS credentialId, transports FROM chat_passkeys WHERE user_id = ?").bind(user.id).all<{ credentialId: string; transports: string | null }>();
  const options = await generateRegistrationOptions({ rpName: "Direct Chat", rpID: rpId(request), userName: user.userId, userDisplayName: user.userId, attestationType: "none", authenticatorSelection: { residentKey: "required", userVerification: "required" }, excludeCredentials: (existing.results || []).map((item) => ({ id: item.credentialId, transports: item.transports ? JSON.parse(item.transports) : undefined })) });
  const id = randomId();
  await chatDatabase().prepare("INSERT INTO chat_passkey_challenges (id, user_id, kind, challenge, expires_at) VALUES (?, ?, 'register', ?, ?)").bind(id, user.id, options.challenge, Date.now() + 120_000).run();
  return Response.json({ id, options }, { headers: { "Cache-Control": "no-store" } });
}
