import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { siteEvents, totpCredentials } from "@/db/schema";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";
import { base32, } from "@/lib/totp";
import { seal } from "@/lib/passkeys";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/security");
  const secret = base32(crypto.getRandomValues(new Uint8Array(20)));
  const sealed = await seal(new TextEncoder().encode(secret));
  const db = getDb(); await db.delete(totpCredentials); await db.insert(totpCredentials).values({ secret: sealed, enabled: false });
  await db.insert(siteEvents).values({ name: "admin_totp_setup", path: "/admin/security", label: "owner" }).catch(() => undefined);
  return Response.json({ secret, issuer: "Lokesh Reddy Admin", account: "owner", otpauth: `otpauth://totp/Lokesh%20Reddy%20Admin:owner?secret=${secret}&issuer=Lokesh%20Reddy%20Admin&algorithm=SHA1&digits=6&period=30` }, { headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) { if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 }); await requireSiteOwner("/admin/security"); const [row] = await getDb().select({ enabled: totpCredentials.enabled }).from(totpCredentials).limit(1); return Response.json({ enabled: Boolean(row?.enabled) }); }
