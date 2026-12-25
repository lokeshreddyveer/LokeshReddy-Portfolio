import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { siteEvents, totpCredentials } from "@/db/schema";
import { adminCredentials, adminMfaCookieName, adminSessionCookieName, hasAdminMfaPreauth, isSameOrigin, signAdminSession } from "@/app/chatgpt-auth";
import { unseal } from "@/lib/passkeys";
import { verify } from "@/lib/totp";

export async function POST(request: Request) {
  if (!isSameOrigin(request) || !(await hasAdminMfaPreauth())) return Response.json({ error: "Password verification required first." }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { code?: string }; const [row] = await getDb().select().from(totpCredentials).limit(1); if (!row || !row.enabled) return Response.json({ error: "Authenticator setup is not complete." }, { status: 400 });
  let secret = ""; try { secret = new TextDecoder().decode(await unseal(row.secret)); } catch { return Response.json({ error: "Authenticator configuration is invalid." }, { status: 500 }); }
  if (!(await verify(secret, body.code || ""))) return Response.json({ error: "Invalid or expired authenticator code." }, { status: 401 });
  const now = new Date().toISOString(); await getDb().update(totpCredentials).set({ updatedAt: now }).where(eq(totpCredentials.id, row.id)); const expires = Date.now() + 8 * 60 * 60 * 1000; const payload = `${adminCredentials().username}.${expires}`; const response = Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } }); response.headers.append("Set-Cookie", `${adminMfaCookieName()}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`); response.headers.append("Set-Cookie", `${adminSessionCookieName()}=${payload}.${await signAdminSession(payload)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`); await getDb().insert(siteEvents).values({ name: "admin_totp_login", path: "/admin/login", label: "owner" }).catch(() => undefined); return response;
}
