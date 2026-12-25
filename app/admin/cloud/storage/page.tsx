import { requireSiteOwner } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { managedAssets } from "@/db/schema";
import { desc } from "drizzle-orm";
import AdminStorageControls from "@/components/admin-storage-controls";

export const dynamic = "force-dynamic";

export default async function AdminObjectStoragePage() {
  await requireSiteOwner("/admin/cloud/storage");
  const assets = await getDb()
    .select()
    .from(managedAssets)
    .orderBy(desc(managedAssets.createdAt))
    .limit(100);
  return (
    <main className="admin-page admin-cloud-page">
      <div className="admin-tool-heading">
        <p className="admin-overline">OPERATIONS / OBJECT STORAGE</p>
        <h1>Object storage.</h1>
        <p>
          Private files stored in R2. Upload, download, or remove assets from
          this owner-only workspace.
        </p>
      </div>
      <section className="admin-shell">
        <div className="admin-topbar admin-tool-sessionbar">
          <span className="admin-private">OWNER ONLY</span>
          <a className="admin-back-link" href="/admin/cloud">
            ← Cloud operations
          </a>
        </div>
        <section className="admin-tool-card admin-storage-page-card">
          <div className="admin-cloud-subhead">Upload and manage assets</div>
          <AdminStorageControls initialAssets={assets} />
          <p className="admin-tool-footnote">
            Files remain private and owner-authenticated. Maximum upload size is
            10 MB.
          </p>
        </section>
      </section>
    </main>
  );
}
