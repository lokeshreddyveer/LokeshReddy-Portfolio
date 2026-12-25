"use client";

import { useState } from "react";
import { Check, Mail, UserRound } from "lucide-react";

export type Submission = {
  id: string; name: string; email: string; company: string | null; role: string | null;
  websiteUrl: string | null; intent: string; subject: string; message: string;
  status: string; createdAt: string;
};

export function AdminSubmissions({ initial }: { initial: Submission[] }) {
  const [items, setItems] = useState(initial);
  const [selectedId, setSelectedId] = useState(initial[0]?.id || "");
  const selected = items.find(item => item.id === selectedId) || items[0];

  async function markRead(item: Submission) {
    if (item.status === "read") return;
    setItems(current => current.map(value => value.id === item.id ? { ...value, status: "read" } : value));
    await fetch("/api/admin/submissions", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id, status: "read" }) });
  }

  if (!items.length) return <div className="admin-submissions-empty"><Mail size={24}/><h2>No form submissions yet.</h2><p>Messages sent through the public contact form will appear here.</p></div>;

  return <div className="admin-submissions-shell">
    <div className="admin-submissions-list">
      <div className="admin-submissions-list-head"><span>Inbox</span><strong>{items.filter(item => item.status === "new").length} new</strong></div>
      {items.map(item => <button key={item.id} className={`admin-submission-row ${item.id === selected?.id ? "selected" : ""} ${item.status === "new" ? "unread" : ""}`} onClick={() => { setSelectedId(item.id); void markRead(item); }}>
        <span className="admin-submission-avatar">{item.name.slice(0, 1).toUpperCase()}</span><span className="admin-submission-row-copy"><strong>{item.name}</strong><small>{item.subject}</small><em>{new Date(item.createdAt).toLocaleString()}</em></span>{item.status === "new" && <i aria-label="New"/>}
      </button>)}
    </div>
    {selected && <article className="admin-submission-detail"><div className="admin-submission-detail-top"><span className="admin-private">{selected.intent}</span><time>{new Date(selected.createdAt).toLocaleString()}</time></div><h2>{selected.subject}</h2><div className="admin-submission-sender"><span className="admin-submission-avatar"><UserRound size={16}/></span><div><strong>{selected.name}</strong><a href={`mailto:${selected.email}`}>{selected.email}</a></div></div><div className="admin-submission-message">{selected.message.split("\n").map((line, index) => <p key={`${selected.id}-${index}`}>{line || " "}</p>)}</div><dl className="admin-submission-meta">{selected.company && <div><dt>Company</dt><dd>{selected.company}</dd></div>}{selected.role && <div><dt>Role / area</dt><dd>{selected.role}</dd></div>}{selected.websiteUrl && <div><dt>Website</dt><dd><a href={selected.websiteUrl} target="_blank" rel="noreferrer">{selected.websiteUrl}</a></dd></div>}</dl><a className="admin-submission-reply" href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}><Check size={15}/> Reply by email</a></article>}
  </div>;
}
