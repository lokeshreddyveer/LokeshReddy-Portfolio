import { ClipboardList } from "lucide-react";
import { requireSiteOwner } from "@/app/chatgpt-auth";
import { ensureContactSubmissionsTable, getDb } from "@/db";
import { contactSubmissions } from "@/db/schema";
import { AdminSubmissions, type Submission } from "@/components/admin-submissions";

export const dynamic = "force-dynamic";

export default async function SubmissionsAdminPage() {
  await requireSiteOwner("/admin/submissions");
  let submissions: Submission[] = [];
  let unavailable = false;
  try {
    await ensureContactSubmissionsTable();
    submissions = (await getDb().select().from(contactSubmissions).orderBy(contactSubmissions.createdAt)).reverse() as Submission[];
  } catch { unavailable = true; }
  return <main className="admin-page admin-submissions-page"><header className="page-heading shell"><div className="admin-tool-heading"><p className="kicker">PRIVATE / CONTACT CHANNEL</p><h1>Form submissions</h1><p>Messages sent through the public contact form, kept separate from your email inbox.</p></div></header><section className="admin-shell admin-submissions-content"><div className="admin-submissions-heading"><div><ClipboardList size={18}/><span>{submissions.length} total submissions</span></div><span className="admin-private">D1 STORED</span></div>{unavailable ? <p className="admin-empty">Submissions are unavailable.</p> : <AdminSubmissions initial={submissions}/>}</section></main>;
}
