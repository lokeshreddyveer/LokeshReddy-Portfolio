import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { adminSettings } from "@/db/schema";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";

const defaults = { analytics_retention_days: "90", rate_limit_public_per_minute: "30", edge_cache_mode: "standard" } as const;
const editable = new Set(Object.keys(defaults));

export async function GET() {
  await requireSiteOwner("/admin/cloud");
  const rows = await getDb().select({ key: adminSettings.key, value: adminSettings.value }).from(adminSettings);
  const settings: Record<string, string> = { ...defaults };
  for (const row of rows) if (editable.has(row.key)) settings[row.key] = row.value;
  return Response.json({ settings }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/cloud");
  const body = await request.json().catch(() => ({})) as { settings?: Record<string, unknown> };
  const incoming = body.settings || {};
  const next: Record<string, string> = {};
  for (const [key, value] of Object.entries(incoming)) {
    if (!editable.has(key) || typeof value !== "string") continue;
    if (key === "analytics_retention_days" || key === "rate_limit_public_per_minute") {
      const numeric = Number(value);
      if (!Number.isInteger(numeric) || numeric < 1 || numeric > 3650) return Response.json({ error: `Invalid value for ${key}.` }, { status: 400 });
      next[key] = String(numeric);
    } else if (["standard", "aggressive", "disabled"].includes(value)) next[key] = value;
  }
  const db = getDb();
  const now = new Date().toISOString();
  for (const [key, value] of Object.entries(next)) await db.insert(adminSettings).values({ key, value, updatedAt: now }).onConflictDoUpdate({ target: adminSettings.key, set: { value, updatedAt: now } });
  return Response.json({ ok: true, settings: next }, { headers: { "Cache-Control": "no-store" } });
}
