import { desc, eq, gte, sql } from "drizzle-orm";
import { Activity, AlertTriangle, Database, FileText, KeyRound, MessageCircle, Users } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { requireSiteOwner } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { chatAttachments, chatBlocks, chatConversations, chatMessages, chatPasskeys, chatReports, chatSessions, chatUsers } from "@/db/schema";

export const dynamic = "force-dynamic";

function value(row: { value?: number | string | bigint } | undefined) {
  return Number(row?.value || 0);
}

function formatBytes(bytes: number) {
  if (!bytes) return "0 B";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default async function ChatOverviewPage() {
  await requireSiteOwner("/admin/chats");
  const db = getDb();
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const todayIso = today.toISOString();
  const now = Date.now();

  const [userCount, conversationCount, messageCount, todayMessageCount, activeSessionCount, attachmentCount, attachmentBytes, blockCount, openReportCount, passkeyCount, recentUsers, reports] = await Promise.all([
    db.select({ value: sql<number>`count(*)` }).from(chatUsers),
    db.select({ value: sql<number>`count(*)` }).from(chatConversations),
    db.select({ value: sql<number>`count(*)` }).from(chatMessages),
    db.select({ value: sql<number>`count(*)` }).from(chatMessages).where(gte(chatMessages.createdAt, todayIso)),
    db.select({ value: sql<number>`count(*)` }).from(chatSessions).where(gte(chatSessions.expiresAt, now)),
    db.select({ value: sql<number>`count(*)` }).from(chatAttachments),
    db.select({ value: sql<number>`coalesce(sum(${chatAttachments.size}), 0)` }).from(chatAttachments),
    db.select({ value: sql<number>`count(*)` }).from(chatBlocks),
    db.select({ value: sql<number>`count(*)` }).from(chatReports).where(eq(chatReports.status, "open")),
    db.select({ value: sql<number>`count(*)` }).from(chatPasskeys),
    db.select({ userId: chatUsers.userId, createdAt: chatUsers.createdAt }).from(chatUsers).orderBy(desc(chatUsers.createdAt)).limit(8),
    db.select({ id: chatReports.id, reason: chatReports.reason, messageId: chatReports.messageId, reportedUserId: chatReports.reportedUserId, createdAt: chatReports.createdAt }).from(chatReports).where(eq(chatReports.status, "open")).orderBy(desc(chatReports.createdAt)).limit(8),
  ]);

  const stats = [
    [Users, "Accounts", value(userCount[0]), "registered User IDs"],
    [MessageCircle, "Conversations", value(conversationCount[0]), "private one-to-one threads"],
    [FileText, "Messages", value(messageCount[0]), `${value(todayMessageCount[0])} today`],
    [Activity, "Active sessions", value(activeSessionCount[0]), "not expired"],
    [Database, "Attachments", value(attachmentCount[0]), formatBytes(value(attachmentBytes[0]))],
    [AlertTriangle, "Open reports", value(openReportCount[0]), `${value(blockCount[0])} blocks recorded`],
  ] as const;

  return <main className="admin-page admin-chat-overview-page">
    <PageHeading eyebrow="PRIVATE / DIRECT CHAT" title="Chat operations." intro="A live overview of account activity, conversations, delivery volume, storage, access signals, and moderation." />
    <section className="admin-shell">
      <div className="admin-topbar admin-secondary-topbar">
        <div className="admin-identity"><Activity size={16} /><span>Direct Chat operations <span className="admin-private">OWNER ONLY</span></span></div>
        <div className="admin-chat-topbar-meta"><span><i /> Data connected</span><span>Refresh on reload</span><a className="admin-back-link" href="/admin">← Admin workspace</a></div>
      </div>

      <section className="admin-chat-kpis" aria-label="Chat overview metrics">
        {stats.map(([Icon, label, count, detail]) => <article key={label}><span className="admin-chat-kpi-icon"><Icon size={16} /></span><p>{label}</p><strong>{count.toLocaleString()}</strong><small>{detail}</small></article>)}
      </section>

      <div className="admin-dashboard-grid admin-chat-grid">
        <article className="admin-panel admin-chat-panel">
          <div className="admin-panel-head"><div><p className="admin-overline">ACCOUNT ACCESS</p><h2>Authentication signals</h2></div><KeyRound size={18} /></div>
          <div className="admin-signal-list"><div><span>Registered accounts</span><strong>{value(userCount[0]).toLocaleString()}</strong></div><div><span>Active sessions</span><strong>{value(activeSessionCount[0]).toLocaleString()}</strong></div><div><span>Passkeys enrolled</span><strong>{value(passkeyCount[0]).toLocaleString()}</strong></div><div><span>Blocked relationships</span><strong>{value(blockCount[0]).toLocaleString()}</strong></div></div>
          <p className="admin-chat-note">Only aggregate operational signals are shown here. Password hashes, session tokens, and message content are never rendered in the console.</p>
        </article>

        <article className="admin-panel admin-chat-panel">
          <div className="admin-panel-head"><div><p className="admin-overline">RECENT ACCOUNTS</p><h2>Newest User IDs</h2></div><Users size={18} /></div>
          {recentUsers.length ? <ul className="admin-chat-list">{recentUsers.map((user) => <li key={user.userId}><span className="admin-chat-avatar">{user.userId.slice(0, 2)}</span><span><strong>{user.userId}</strong><small>Created {formatDate(user.createdAt)}</small></span></li>)}</ul> : <p className="admin-empty">No accounts have been created yet.</p>}
        </article>

        <article className="admin-panel admin-panel-wide admin-chat-panel">
          <div className="admin-panel-head"><div><p className="admin-overline">MODERATION QUEUE</p><h2>Open reports</h2></div><a className="admin-panel-action" href="#reports">{value(openReportCount[0]) ? "Review queue ↓" : "No action needed"}</a></div>
          <div id="reports" className="admin-chat-report-list">{reports.length ? reports.map((report) => <div key={report.id}><span className="admin-chat-report-dot" /><div><strong>{report.reason}</strong><small>{report.messageId ? `Message ${report.messageId.slice(0, 12)}…` : report.reportedUserId ? `User ${report.reportedUserId}` : "User report"} · {formatDate(report.createdAt)}</small></div></div>) : <p className="admin-empty">No open reports. The moderation queue is clear.</p>}</div>
          <div className="admin-chat-panel-footer"><span>Attachments recorded: <strong>{value(attachmentCount[0]).toLocaleString()}</strong> · {formatBytes(value(attachmentBytes[0]))}</span><a className="admin-inline-link" href="/admin/chats#reports">Open moderation view →</a></div>
        </article>
      </div>
    </section>
  </main>;
}
