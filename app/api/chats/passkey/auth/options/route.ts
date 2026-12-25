import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { chatDatabase, enforceChatRateLimit, requireSameOrigin } from "@/lib/chat-auth";
import { randomId, rpId } from "@/lib/passkeys";

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const rate = await enforceChatRateLimit(request, "chat-passkey", 10, 15 * 60_000);
  if (!rate.allowed) return Response.json({ error: "Too many passkey attempts. Try again later." }, { status: 429 });
  const credentials = await chatDatabase().prepare("SELECT credential_id AS credentialId, transports FROM chat_passkeys").all<{ credentialId: string; transports: string | null }>();
  if (!credentials.results?.length) return Response.json({ error: "No passkey is enrolled for chat." }, { status: 404 });
  const options = await generateAuthenticationOptions({ rpID: rpId(request), userVerification: "required", allowCredentials: credentials.results.map((item) => ({ id: item.credentialId, transports: item.transports ? JSON.parse(item.transports) : undefined })) });
  const id = randomId();
  await chatDatabase().prepare("INSERT INTO chat_passkey_challenges (id, kind, challenge, expires_at) VALUES (?, 'authenticate', ?, ?)").bind(id, options.challenge, Date.now() + 120_000).run();
  return Response.json({ id, options }, { headers: { "Cache-Control": "no-store" } });
}
