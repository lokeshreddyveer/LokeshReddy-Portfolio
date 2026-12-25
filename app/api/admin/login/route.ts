import { NextResponse } from "next/server";
import { adminCredentials, adminMfaCookieName, adminSessionCookieName, clearAdminLoginAttempts, constantTimeStringEqual, consumeAdminLoginAttempt, isSameOrigin, signAdminMfa, signAdminSession } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { recoveryCodes, siteEvents } from "@/db/schema";
import { and, eq, isNull } from "drizzle-orm";
import { hashCode } from "@/lib/passkeys";

export async function POST(request: Request) {
  if (!isSameOrigin(request) || request.headers.get("content-type")?.toLowerCase().split(";")[0] !== "application/json") return Response.json({ error: "Invalid sign-in request." }, { status: 403 });
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 4096) return Response.json({ error: "Invalid sign-in request." }, { status: 413 });
  const body = await request.json().catch(() => ({})) as { username?: string; password?: string; recoveryCode?: string; fallbackOtp?: boolean };
  const username = typeof body.username === "string" ? body.username.slice(0, 120) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 512) : "";
  const attempt = consumeAdminLoginAttempt(request, username);
  if (!attempt.allowed) return Response.json({ error: "Too many sign-in attempts. Try again later." }, { status: 429, headers: { "Retry-After": String(attempt.retryAfter), "Cache-Control": "no-store" } });
  const credentials = adminCredentials();
  let valid = Boolean(credentials.username && credentials.password && constantTimeStringEqual(username, credentials.username) && constantTimeStringEqual(password, credentials.password));
  if (!valid && constantTimeStringEqual(username, credentials.username) && typeof body.recoveryCode === "string" && body.recoveryCode.length <= 80) { const db = getDb(); const [code] = await db.select().from(recoveryCodes).where(and(eq(recoveryCodes.codeHash, await hashCode(body.recoveryCode.trim().toUpperCase())), isNull(recoveryCodes.usedAt))).limit(1); if (code) { const updated = await db.update(recoveryCodes).set({ usedAt: new Date().toISOString() }).where(and(eq(recoveryCodes.id, code.id), isNull(recoveryCodes.usedAt))).returning({ id: recoveryCodes.id }); valid = updated.length === 1; } }
  if (!valid) return NextResponse.json({ error: "Incorrect credentials or recovery code." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  // Password is only the first factor. Continue to the local authenticator challenge;
  // passkeys remain available through the automatic passkey-first flow.
  if (!body.recoveryCode) { const expires = Date.now() + 120000; const payload = `${credentials.username}.${expires}`; const response = NextResponse.json({ totpRequired: true }, { status: 202, headers: { "Cache-Control": "no-store" } }); response.cookies.set(adminMfaCookieName(), `${payload}.${await signAdminMfa(payload)}`, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 120 }); return response; }
  clearAdminLoginAttempts(request, username);
  await getDb().insert(siteEvents).values({ name: "admin_login", path: "/admin/login", label: "owner" }).catch(() => undefined);
  const expires = Date.now() + 8 * 60 * 60 * 1000;
  const payload = `${credentials.username}.${expires}`;
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(adminSessionCookieName(), `${payload}.${await signAdminSession(payload)}`, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 8 * 60 * 60 });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminSessionCookieName(), "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
  response.cookies.set("lr_admin_session", "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
