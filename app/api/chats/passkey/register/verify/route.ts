import { verifyRegistrationResponse } from "@simplewebauthn/server";
import { chatDatabase, getChatUser, requireSameOrigin } from "@/lib/chat-auth";
import { origin, rpId, seal } from "@/lib/passkeys";

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const user = await getChatUser(request);
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  const body = await request.json().catch(() => null) as { id?: string; response?: any } | null;
  if (!body?.id || !body.response) return Response.json({ error: "Invalid enrollment." }, { status: 400 });
  const challenge = await chatDatabase().prepare("SELECT challenge FROM chat_passkey_challenges WHERE id = ? AND user_id = ? AND kind = 'register' AND expires_at > ?").bind(body.id, user.id, Date.now()).first<{ challenge: string }>();
  if (!challenge) return Response.json({ error: "Enrollment expired." }, { status: 400 });
  try {
    const verification = await verifyRegistrationResponse({ response: body.response, expectedChallenge: challenge.challenge, expectedOrigin: origin(request), expectedRPID: rpId(request), requireUserVerification: true });
    if (!verification.verified) throw new Error("verification failed");
    const credential = verification.registrationInfo?.credential;
    if (!credential) throw new Error("missing credential");
    await chatDatabase().batch([
      chatDatabase().prepare("INSERT INTO chat_passkeys (id, user_id, credential_id, public_key, counter, transports) VALUES (?, ?, ?, ?, ?, ?)").bind(crypto.randomUUID(), user.id, credential.id, await seal(credential.publicKey), credential.counter, JSON.stringify(credential.transports || [])),
      chatDatabase().prepare("DELETE FROM chat_passkey_challenges WHERE id = ?").bind(body.id),
    ]);
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Passkey enrollment failed." }, { status: 400 }); }
}
