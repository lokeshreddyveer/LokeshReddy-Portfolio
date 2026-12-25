import type { Metadata } from "next";
import "./admin.css";
import {
  BarChart3,
  ClipboardCheck,
  Cloud,
  Database,
  Gauge,
  History,
  Mail,
  Inbox,
  MessageSquare,
  MessagesSquare,
  Search,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: { absolute: "Admin Console | Lokesh Reddy V" },
  description: "Private owner console for lokeshreddy.dev.",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-app-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/admin">
          <span>LR.</span>
          <div>
            <strong>Owner console</strong>
            <small>PRIVATE / CONTROL PLANE</small>
          </div>
        </a>
        <nav aria-label="Admin navigation">
          <a className="admin-nav-link" href="/admin/analytics">
            <BarChart3 size={16} /> <span>Overview</span>
          </a>
          <a className="admin-nav-link" href="/admin/cloud">
            <Cloud size={16} /> <span>Cloud operations</span>
          </a>
          <a className="admin-nav-link" href="/admin/cloud/storage">
            <Database size={16} /> <span>Object storage</span>
          </a>
          <a className="admin-nav-link" href="/admin/comments">
            <MessageSquare size={16} /> <span>Discussion</span>
          </a>
          <a className="admin-nav-link" href="/admin/chats">
            <MessagesSquare size={16} /> <span>Direct Chat</span>
          </a>
          <a className="admin-nav-link" href="/admin/email">
            <Mail size={16} /> <span>Email</span>
          </a>
          <a className="admin-nav-link" href="/admin/submissions">
            <Inbox size={16} /> <span>Form submissions</span>
          </a>
          <a className="admin-nav-link" href="/admin/security">
            <ShieldCheck size={16} /> <span>Security</span>
          </a>
          <a className="admin-nav-link" href="/admin/checks">
            <ClipboardCheck size={16} /> <span>Security checks</span>
          </a>
          <a className="admin-nav-link" href="/admin/performance">
            <Gauge size={16} /> <span>Performance</span>
          </a>
          <a className="admin-nav-link" href="/admin/versions">
            <History size={16} /> <span>Versions</span>
          </a>
          <a className="admin-nav-link" href="/admin/seo">
            <Search size={16} /> <span>SEO & indexing</span>
          </a>
        </nav>
        <div className="admin-sidebar-foot">
          <form action="/api/admin/logout" method="post">
            <button className="admin-sidebar-signout" type="submit">
              Sign out
            </button>
          </form>
          <div className="admin-sidebar-access">
            Signed owner access
            <br />
            <span>Session protected</span>
          </div>
        </div>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
