import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { adminSettings } from "@/db/schema";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";

function mask(value: string) { return value ? `${value.slice(0, 2)}••••${value.slice(-2)}` : "Not configured"; }

export async function GET() {
  await requireSiteOwner("/admin/security");
  const [row] = await getDb().select({ value: adminSettings.value }).from(adminSettings).where(eq(adminSettings.key, "recovery_mobile")).limit(1);
  return Response.json({ mobile: mask(row?.value || "") }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request) || request.headers.get("content-type")?.toLowerCase().split(";")[0] !== "application/json") return Response.json({ error: "Invalid settings request." }, { status: 403 });
  await requireSiteOwner("/admin/security");
  const body = await request.json().catch(() => ({})) as { mobile?: string };
  const mobile = typeof body.mobile === "string" ? body.mobile.trim().replace(/[\s()-]/g, "") : "";
  if (!/^\+[1-9]\d{7,14}$/.test(mobile)) return Response.json({ error: "Use an international number, for example +14155552671." }, { status: 400 });
  await getDb().insert(adminSettings).values({ key: "recovery_mobile", value: mobile, updatedAt: new Date().toISOString() }).onConflictDoUpdate({ target: adminSettings.key, set: { value: mobile, updatedAt: new Date().toISOString() } });
  return Response.json({ ok: true, mobile: mask(mobile) }, { headers: { "Cache-Control": "no-store" } });
}
