import { env } from "cloudflare:workers";
import { getDb } from "@/db";
import { jobRuns } from "@/db/schema";
import { pruneOperationalData } from "@/lib/ops";

export async function POST(request: Request) {
  const configured = (env as unknown as Record<string, string | undefined>).OPS_CRON_SECRET || process.env.OPS_CRON_SECRET || "";
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  if (!configured || supplied !== configured) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const result = await pruneOperationalData();
    await getDb().insert(jobRuns).values({ job: "operational-maintenance", status: "succeeded", detail: JSON.stringify(result) });
    return Response.json({ ok: true, result });
  } catch (error) {
    await getDb().insert(jobRuns).values({ job: "operational-maintenance", status: "failed", detail: error instanceof Error ? error.message.slice(0, 240) : "unknown error" }).catch(() => undefined);
    return Response.json({ error: "Maintenance failed." }, { status: 503 });
  }
}
