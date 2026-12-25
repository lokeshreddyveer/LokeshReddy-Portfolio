import { generateRegistrationOptions } from "@simplewebauthn/server";
import { desc } from "drizzle-orm";
import { requireSiteOwner, isSameOrigin } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { authChallenges, passkeyCredentials } from "@/db/schema";
import { randomId, rpId } from "@/lib/passkeys";
export async function POST(request: Request) { if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 }); await requireSiteOwner("/admin/security"); const db = getDb(); const credentials = await db.select({ credentialId: passkeyCredentials.credentialId, transports: passkeyCredentials.transports }).from(passkeyCredentials).orderBy(desc(passkeyCredentials.id)); const options = await generateRegistrationOptions({ rpName: "Lokesh Reddy Admin", rpID: rpId(request), userName: "lokeshreddyveerabhadra", userDisplayName: "Lokesh Reddy V", attestationType: "none", authenticatorSelection: { residentKey: "required", userVerification: "required" }, excludeCredentials: credentials.map(c => ({ id: c.credentialId, transports: c.transports ? JSON.parse(c.transports) : undefined })) }); const id = randomId(); await db.insert(authChallenges).values({ id, kind: "register", challenge: options.challenge, expiresAt: Date.now() + 120000 }); return Response.json({ id, options }, { headers: { "Cache-Control": "no-store" } }); }
