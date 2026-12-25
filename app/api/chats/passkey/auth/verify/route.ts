import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { chatDatabase, createChatSession, requireSameOrigin } from "@/lib/chat-auth";
import { origin, rpId, unseal } from "@/lib/passkeys";

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => null) as { id?: string; response?: any } | null;
  if (!body?.id || !body.response) return Response.json({ error: "Invalid passkey response." }, { status: 400 });
  const challenge = await chatDatabase().prepare("SELECT challenge FROM chat_passkey_challenges WHERE id = ? AND kind = 'authenticate' AND expires_at > ?").bind(body.id, Date.now()).first<{ challenge: string }>();
  const stored = await chatDatabase().prepare("SELECT p.id, p.user_id AS accountId, u.user_id AS userId, p.credential_id AS credentialId, p.public_key AS publicKey, p.counter, p.transports FROM chat_passkeys p JOIN chat_users u ON u.id = p.user_id WHERE p.credential_id = ?").bind(body.response.id).first<{ id: string; accountId: string; userId: string; credentialId: string; publicKey: string; counter: number; transports: string | null }>();
  if (!challenge || !stored) return Response.json({ error: "Passkey challenge expired or unknown." }, { status: 401 });
  try {
    const verification = await verifyAuthenticationResponse({ response: body.response, expectedChallenge: challenge.challenge, expectedOrigin: origin(request), expectedRPID: rpId(request), requireUserVerification: true, credential: { id: stored.credentialId, publicKey: await unseal(stored.publicKey), counter: stored.counter, transports: stored.transports ? JSON.parse(stored.transports) : [] } });
    if (!verification.verified) throw new Error("verification failed");
    await chatDatabase().batch([
      chatDatabase().prepare("UPDATE chat_passkeys SET counter = ? WHERE id = ?").bind(verification.authenticationInfo.newCounter, stored.id),
      chatDatabase().prepare("DELETE FROM chat_passkey_challenges WHERE id = ?").bind(body.id),
    ]);
    return Response.json({ ok: true, userId: stored.userId }, { headers: { "Cache-Control": "no-store", "Set-Cookie": await createChatSession(stored.accountId) } });
  } catch { return Response.json({ error: "Passkey verification failed." }, { status: 401 }); }
}
