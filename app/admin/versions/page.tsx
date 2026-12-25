import { desc } from "drizzle-orm";
import { requireSiteOwner } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { changelogEntries } from "@/db/schema";
import AdminToolPage from "@/components/admin-tool-page";
export const dynamic = "force-dynamic";
export default async function VersionsPage(){ await requireSiteOwner("/admin/versions"); const rows=await getDb().select().from(changelogEntries).orderBy(desc(changelogEntries.createdAt)).limit(30); return <AdminToolPage eyebrow="CONTENT / CHANGE HISTORY" title="Versions & releases." intro="A readable history of published content and release notes, kept separate from the live site experience."><article className="admin-tool-card">{rows.length?<div className="admin-version-list">{rows.map(row=><div key={row.id}><span>{row.version}</span><div><h2>{row.title}</h2><p>{row.summary}</p></div><time>{row.createdAt}</time></div>)}</div>:<p>No changelog entries have been recorded yet. New published releases can be added here without exposing internal deployment identifiers.</p>}</article></AdminToolPage>; }
