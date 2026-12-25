import { desc } from "drizzle-orm";
import { Database } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import AdminComments from "@/components/admin-comments";
import { requireSiteOwner } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { articleComments } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function CommentsAdminPage() {
  await requireSiteOwner("/admin/comments");
  const comments = await getDb().select({ id: articleComments.id, articleSlug: articleComments.articleSlug, authorName: articleComments.authorName, body: articleComments.body, createdAt: articleComments.createdAt }).from(articleComments).orderBy(desc(articleComments.createdAt)).limit(200);
  return <main className="admin-page admin-discussion-page"><PageHeading eyebrow="PRIVATE / OWNER CONSOLE" title="Reader discussion." intro="Review and remove comments posted on articles."/><section className="shell admin-dashboard"><div className="admin-topbar admin-secondary-topbar"><div className="admin-identity"><Database size={16}/><span>Published discussion <span className="admin-private">OWNER ONLY</span></span></div><form action="/api/admin/logout" method="post"><button className="admin-signout" type="submit">Sign out</button></form></div><article className="admin-card admin-card-wide"><div className="admin-card-head"><Database/><div><p className="kicker">COMMENTS</p><h2>Published discussion</h2></div><strong>{comments.length}</strong></div><AdminComments initial={comments}/></article></section></main>;
}
