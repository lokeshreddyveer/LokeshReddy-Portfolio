import { requireSiteOwner } from "@/app/chatgpt-auth";
import AdminEmail, { type AdminEmailMessage } from "@/components/admin-email";
import { callEmailWorker } from "@/lib/worker-email";
import { cleanEmailBody } from "@/lib/email-format";

export const dynamic = "force-dynamic";

export default async function EmailAdminPage() {
  await requireSiteOwner("/admin/email");
  let messages: AdminEmailMessage[] = [];
  let unavailable = false;
  try {
    const response = await callEmailWorker("/v1/messages");
    if (response.ok) messages = (((await response.json()) as { messages?: AdminEmailMessage[] }).messages || []).map((message) => ({ ...message, body: cleanEmailBody(message.body) }));
    else unavailable = true;
  } catch { unavailable = true; }
  const unread = messages.filter((message) => message.status === "unread").length;
  return <main className="admin-page admin-email-page"><header className="page-heading shell email-page-heading"><div className="email-heading-row"><div><p className="email-admin-badge">Admin</p><h1>Email</h1><p>contact@lokeshreddy.dev</p></div><span className="email-unread-count">{unread} unread</span></div><div className="email-heading-meta"><span><strong>{messages.length}</strong> messages</span><span><strong>{unread}</strong> unread</span><span className="email-connection-state"><i /> Connected</span></div></header><section className="shell admin-email-shell">{unavailable ? <p className="admin-empty">Email service is not configured.</p> : <AdminEmail initial={messages}/>}</section></main>;
}
