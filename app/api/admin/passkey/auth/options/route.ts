import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { isSameOrigin } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { authChallenges, passkeyCredentials } from "@/db/schema";
import { randomId, rpId } from "@/lib/passkeys";
export async function POST(request: Request) { if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 }); const credentials = await getDb().select({ credentialId: passkeyCredentials.credentialId, transports: passkeyCredentials.transports }).from(passkeyCredentials); if (!credentials.length) return Response.json({ error: "No passkey enrolled." }, { status: 404 }); const options = await generateAuthenticationOptions({ rpID: rpId(request), userVerification: "required", allowCredentials: credentials.map(c => ({ id: c.credentialId, transports: c.transports ? JSON.parse(c.transports) : undefined })) }); const id = randomId(); await getDb().insert(authChallenges).values({ id, kind: "authenticate", challenge: options.challenge, expiresAt: Date.now() + 120000 }); return Response.json({ id, options }, { headers: { "Cache-Control": "no-store" } }); }
