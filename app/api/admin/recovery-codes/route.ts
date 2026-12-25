import { desc } from "drizzle-orm";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { recoveryCodes, siteEvents } from "@/db/schema";
import { hashCode, newRecoveryCode } from "@/lib/passkeys";
export async function POST(request: Request) { if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 }); await requireSiteOwner("/admin/security"); const db = getDb(); await db.delete(recoveryCodes); const codes = Array.from({ length: 8 }, newRecoveryCode); for (const code of codes) await db.insert(recoveryCodes).values({ codeHash: await hashCode(code) }); await db.insert(siteEvents).values({ name: "admin_recovery_codes_generated", path: "/admin/security", label: "owner" }).catch(() => undefined); return Response.json({ codes }, { headers: { "Cache-Control": "no-store" } }); }
