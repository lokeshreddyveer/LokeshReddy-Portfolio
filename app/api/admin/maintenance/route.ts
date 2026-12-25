import { getDb } from "@/db";
import { jobRuns } from "@/db/schema";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";
import { pruneOperationalData } from "@/lib/ops";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/cloud");
  try {
    const result = await pruneOperationalData();
    await getDb().insert(jobRuns).values({ job: "operational-maintenance", status: "succeeded", detail: JSON.stringify(result) });
    return Response.json({ ok: true, result });
  } catch (error) {
    await getDb().insert(jobRuns).values({ job: "operational-maintenance", status: "failed", detail: error instanceof Error ? error.message.slice(0, 240) : "unknown error" }).catch(() => undefined);
    return Response.json({ error: "Maintenance could not complete." }, { status: 503 });
  }
}
