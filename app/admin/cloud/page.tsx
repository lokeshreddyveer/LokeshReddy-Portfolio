import { requireSiteOwner } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { desc } from "drizzle-orm";
import { errorEvents, jobRuns, managedAssets } from "@/db/schema";
import AdminCloudControls from "@/components/admin-cloud-controls";
import { env } from "cloudflare:workers";

export const dynamic = "force-dynamic";

export default async function AdminCloudPage() {
  await requireSiteOwner("/admin/cloud");
  const db = getDb();
  const [assets, errors, jobs] = await Promise.all([
    db.select().from(managedAssets).orderBy(desc(managedAssets.createdAt)).limit(100),
    db.select().from(errorEvents).orderBy(desc(errorEvents.createdAt)).limit(30),
    db.select().from(jobRuns).orderBy(desc(jobRuns.createdAt)).limit(10),
  ]);
  return <AdminCloudControls environment={env.APP_ENV || "production"} initialAssets={assets} initialErrors={errors} initialJobs={jobs}/>;
}
