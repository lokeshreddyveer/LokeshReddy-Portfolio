import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { authChallenges, passkeyCredentials, siteEvents } from "@/db/schema";
import { adminCredentials, adminMfaCookieName, adminSessionCookieName, isSameOrigin, signAdminSession } from "@/app/chatgpt-auth";
import { origin, rpId, unseal } from "@/lib/passkeys";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json().catch(() => null) as { id?: string; response?: any } | null;
  if (!body?.id || !body.response) return Response.json({ error: "Invalid authentication" }, { status: 400 });
  const db = getDb(); const [challenge] = await db.select().from(authChallenges).where(eq(authChallenges.id, body.id)).limit(1);
  if (!challenge || challenge.kind !== "authenticate" || challenge.expiresAt < Date.now()) return Response.json({ error: "Authentication expired" }, { status: 400 });
  const [stored] = await db.select().from(passkeyCredentials).where(eq(passkeyCredentials.credentialId, body.response.id)).limit(1);
  if (!stored) return Response.json({ error: "Unknown passkey" }, { status: 401 });
  try {
    const verification = await verifyAuthenticationResponse({ response: body.response, expectedChallenge: challenge.challenge, expectedOrigin: origin(request), expectedRPID: rpId(request), requireUserVerification: true, credential: { id: stored.credentialId, publicKey: await unseal(stored.publicKey), counter: stored.counter, transports: stored.transports ? JSON.parse(stored.transports) : [] } });
    if (!verification.verified) throw new Error("verification failed");
    await db.update(passkeyCredentials).set({ counter: verification.authenticationInfo.newCounter }).where(eq(passkeyCredentials.id, stored.id)); await db.delete(authChallenges).where(eq(authChallenges.id, body.id));
    await db.insert(siteEvents).values({ name: "admin_passkey_login", path: "/admin/login", label: "owner" }).catch(() => undefined);
    const expires = Date.now() + 8 * 60 * 60 * 1000; const username = adminCredentials().username; const payload = `${username}.${expires}`; const response = Response.json({ ok: true }); response.headers.set("Cache-Control", "no-store"); response.headers.append("Set-Cookie", `${adminSessionCookieName()}=${payload}.${await signAdminSession(payload)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`); response.headers.append("Set-Cookie", `${adminMfaCookieName()}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`); return response;
  } catch { return Response.json({ error: "Passkey authentication failed." }, { status: 401 }); }
}
