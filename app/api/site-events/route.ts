import { getDb } from "@/db";
import { siteEvents, demoRuns } from "@/db/schema";
import { recordError } from "@/lib/ops";

const allowed = new Set(["note_open", "case_study_open", "resume_open", "article_share", "security_open", "contact_open", "reddy_open", "reddy_question", "reddy_answer", "demo_run"]);

export async function POST(request: Request) {
  try {
    const body = await request.json() as { name?: string; path?: string; label?: string; demo?: string; mode?: string; score?: number; latencyMs?: number };
    if (!body.name || !allowed.has(body.name) || !body.path) return Response.json({ error: "Invalid event" }, { status: 400 });
    const db = getDb();
    if (body.name === "demo_run") {
      await db.insert(demoRuns).values({ demo: String(body.demo ?? "unknown").slice(0, 48), mode: body.mode ? String(body.mode).slice(0, 80) : null, score: typeof body.score === "number" ? Math.round(body.score) : null, latencyMs: typeof body.latencyMs === "number" ? Math.round(body.latencyMs) : null });
    } else {
      await db.insert(siteEvents).values({ name: body.name, path: String(body.path).slice(0, 160), label: body.label ? String(body.label).slice(0, 120) : null });
    }
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    await recordError("/api/site-events", error);
    return Response.json({ ok: false }, { status: 503 });
  }
}
