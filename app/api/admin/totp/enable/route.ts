import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { siteEvents, totpCredentials } from "@/db/schema";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";
import { unseal } from "@/lib/passkeys";
import { verify } from "@/lib/totp";

export async function POST(request: Request) { if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 }); await requireSiteOwner("/admin/security"); const body = await request.json().catch(() => ({})) as { code?: string }; const [row] = await getDb().select().from(totpCredentials).limit(1); if (!row) return Response.json({ error: "Start authenticator setup first." }, { status: 400 }); let secret = ""; try { secret = new TextDecoder().decode(await unseal(row.secret)); } catch { return Response.json({ error: "Authenticator configuration is invalid." }, { status: 500 }); } if (!(await verify(secret, body.code || ""))) return Response.json({ error: "That code is not valid. Try the current code in your authenticator." }, { status: 400 }); await getDb().update(totpCredentials).set({ enabled: true, updatedAt: new Date().toISOString() }).where(eq(totpCredentials.id, row.id)); await getDb().insert(siteEvents).values({ name: "admin_totp_enabled", path: "/admin/security", label: "owner" }).catch(() => undefined); return Response.json({ ok: true }); }
