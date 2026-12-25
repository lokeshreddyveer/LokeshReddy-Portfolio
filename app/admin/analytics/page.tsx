import { desc, sql } from "drizzle-orm";
import { Activity, ArrowLeft, BarChart3, Bot, Eye, Heart, MessageCircle, Share2, ShieldCheck } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { requireSiteOwner } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { articleComments, articleLikeEvents, articleReads, demoRuns, siteEvents } from "@/db/schema";
import AdminAnalyticsConsole from "@/components/admin-analytics-console";

export const dynamic = "force-dynamic";
const number = (value: number) => new Intl.NumberFormat("en-US").format(value);
const eventCount = (events: Array<{ name: string; total: number }>, name: string) => Number(events.find((event) => event.name === name)?.total ?? 0);

export default async function AnalyticsPage() {
  const user = await requireSiteOwner("/admin/analytics");
  const db = getDb();
  const [events, demos, reads, likes, comments, groupedEvents] = await Promise.all([
    db.select({ id: siteEvents.id, name: siteEvents.name, path: siteEvents.path, label: siteEvents.label, createdAt: siteEvents.createdAt }).from(siteEvents).orderBy(desc(siteEvents.createdAt)).limit(5000),
    db.select({ id: demoRuns.id, demo: demoRuns.demo, mode: demoRuns.mode, latencyMs: demoRuns.latencyMs }).from(demoRuns).orderBy(desc(demoRuns.createdAt)).limit(8),
    db.select({ slug: articleReads.slug, count: articleReads.count }).from(articleReads).orderBy(desc(articleReads.count)),
    db.select({ slug: articleLikeEvents.articleSlug, createdAt: articleLikeEvents.createdAt }).from(articleLikeEvents).orderBy(desc(articleLikeEvents.createdAt)),
    db.select({ id: articleComments.id, articleSlug: articleComments.articleSlug, authorName: articleComments.authorName, body: articleComments.body, createdAt: articleComments.createdAt }).from(articleComments).orderBy(desc(articleComments.createdAt)).limit(100),
    db.select({ name: siteEvents.name, total: sql<number>`count(*)` }).from(siteEvents).groupBy(siteEvents.name),
  ]);
  const totals = { events: groupedEvents.reduce((sum, item) => sum + Number(item.total), 0), readers: reads.reduce((sum, item) => sum + Number(item.count), 0), likes: likes.length, comments: comments.length, reddy: eventCount(groupedEvents, "reddy_question"), shares: eventCount(groupedEvents, "article_share") };
  return <main className="admin-page admin-analytics-page"><PageHeading eyebrow="PRIVATE / OWNER CONSOLE" title="Analytics overview." intro="The operating view of what readers open, use, share, and discuss across the portfolio."/><section className="admin-shell"><div className="admin-topbar"><div className="admin-identity"><ShieldCheck size={16}/><span>Signed in as <strong>{user.displayName}</strong></span><span className="admin-private">OWNER ONLY</span></div><div className="admin-topbar-actions"><a className="admin-back-link" href="/admin"><ArrowLeft size={14}/> Admin workspace</a><form action="/api/admin/logout" method="post"><button className="admin-signout" type="submit">Sign out</button></form></div></div><div className="admin-kpis"><article><span className="admin-kpi-icon"><Eye size={16}/></span><p>Readers</p><strong>{number(totals.readers)}</strong><small>article opens recorded</small></article><article><span className="admin-kpi-icon"><Heart size={16}/></span><p>Likes</p><strong>{number(totals.likes)}</strong><small>one-hour unique window</small></article><article><span className="admin-kpi-icon"><MessageCircle size={16}/></span><p>Comments</p><strong>{number(totals.comments)}</strong><small>published discussion</small></article><article><span className="admin-kpi-icon"><Bot size={16}/></span><p>Reddy questions</p><strong>{number(totals.reddy)}</strong><small>assistant conversations</small></article><article><span className="admin-kpi-icon"><Share2 size={16}/></span><p>Shares</p><strong>{number(totals.shares)}</strong><small>share actions</small></article></div><AdminAnalyticsConsole events={events} reads={reads} likes={likes} comments={comments} demos={demos}/></section><footer className="admin-analytics-footer"><span>Lokesh Reddy · owner analytics</span><span>Private operational view</span></footer></main>;
}
