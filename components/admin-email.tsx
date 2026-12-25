"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Check, ChevronDown, Command, Mail, PenLine, Reply, Trash2, RotateCcw, Paperclip } from "lucide-react";
import { cleanEmailBody, decodeEmailHeader } from "@/lib/email-format";
import styles from "./admin-email.module.css";
import "./admin-email-overrides.css";

export type AdminEmailMessage = {
  id: string; sender_name: string; sender_email: string; subject: string | null; body: string;
  status: string; received_at: string; replied_at: string | null; folder?: string; deleted_at?: string | null;
  sent_at?: string | null; updated_at?: string | null; recipient_email?: string | null; recipient_name?: string | null;
  draft_body?: string | null; thread_id?: string | null; parent_message_id?: string | null; message_id?: string | null;
  attachments?: { id: string; filename: string; content_type: string; size_bytes: number }[];
};

type Filter = "all" | "unread" | "replied";
type Folder = "inbox" | "sent" | "drafts" | "trash";

function normalizeMessage(message: AdminEmailMessage) {
  let body = cleanEmailBody(message.body || message.draft_body || "");
  body = body.replace(/\[\[email-image:cid:([^|]+)\|([^\]]*)\]\]/gi, (marker, rawCid: string, alt: string) => {
    const cid = rawCid.split("@")[0].replace(/[<>]/g, "").toLowerCase();
    const file = message.attachments?.find((item) => item.filename.toLowerCase() === cid || item.filename.toLowerCase().startsWith(cid));
    return file ? `[[email-image:/api/admin/email/attachment?message_id=${encodeURIComponent(message.id)}&attachment_id=${encodeURIComponent(file.id)}|${alt}]]` : marker;
  });
  return { ...message, sender_name: decodeEmailHeader(message.sender_name), sender_email: decodeEmailHeader(message.sender_email), subject: decodeEmailHeader(message.subject), body };
}
function relativeTime(value: string) { const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000)); if (minutes < 60) return `${minutes || 1}m ago`; const hours = Math.floor(minutes / 60); if (hours < 24) return `${hours}h ago`; const days = Math.floor(hours / 24); if (days < 7) return `${days}d ago`; return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
function initials(name: string) { return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?"; }
function avatarTone(name: string) { return `hsl(${[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 360} 38% 82%)`; }
function messageTime(message: AdminEmailMessage) { return new Date(message.sent_at || message.received_at).getTime(); }
const mailboxAddress = "contact@lokeshreddy.dev";
function normalizedEmail(value: string | null | undefined) { return (value || "").trim().toLowerCase(); }
function normalizedSubject(value: string | null | undefined) {
  return (value || "(no subject)").replace(/^(?:(?:re|fw|fwd)\s*:\s*)+/i, "").replace(/\s+/g, " ").trim().toLowerCase() || "(no subject)";
}
function threadParticipants(message: AdminEmailMessage) {
  const sender = normalizedEmail(message.sender_email);
  const recipient = normalizedEmail(message.recipient_email) || (sender && sender !== mailboxAddress ? mailboxAddress : "");
  return [sender, recipient].filter(Boolean).filter((value, index, all) => all.indexOf(value) === index).sort().join("|") || sender || "unknown";
}
function threadKey(message: AdminEmailMessage) {
  if (message.thread_id?.trim()) return `thread:${message.thread_id.trim()}`;
  if (message.parent_message_id?.trim()) return `parent:${message.parent_message_id.trim()}`;
  return `fallback:${normalizedSubject(message.subject)}:${threadParticipants(message)}`;
}
function messageRecipient(message: AdminEmailMessage, thread: AdminEmailMessage[]) {
  if (message.recipient_email && message.recipient_email.toLowerCase() !== mailboxAddress) return message.recipient_email;
  if (message.sender_email.toLowerCase() === mailboxAddress) {
    const threadSender = [...thread].reverse().find((item) => item.sender_email.toLowerCase() !== mailboxAddress)?.sender_email;
    if (threadSender) return threadSender;
  }
  return message.recipient_email || (message.sender_email.toLowerCase() === mailboxAddress ? "Recipient unavailable" : mailboxAddress);
}
function splitQuote(body: string) {
  const match = body.match(/\n(?=(?:On .+ wrote:|>+\s?|[-_ ]*(?:Original Message|Forwarded message)[-_ ]*))/i);
  return match?.index === undefined ? { main: body, quote: "" } : { main: body.slice(0, match.index).trim(), quote: body.slice(match.index).trim() };
}
function linkifyEmailBody(value: string) {
  const normalized = value
    .replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/gi, "$1")
    .replace(/\[image:\s*([^\]]+)\]/gi, "Image: $1")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/gi, "$1 $2")
    .replace(/\*([^*]+)\*/g, "$1");
  const parts = normalized.split(/(https?:\/\/[^\s<]+|mailto:[^\s<]+|www\.[^\s<]+)/gi);
  return parts.map((part, index) => {
    if (!/^(?:https?:\/\/|mailto:|www\.)/i.test(part)) return <Fragment key={index}>{part}</Fragment>;
    const trailing = part.match(/[),.;!?]+$/)?.[0] || "";
    const label = trailing ? part.slice(0, -trailing.length) : part;
    const href = /^www\./i.test(label) ? `https://${label}` : label;
    const external = /^https?:\/\//i.test(href);
    const friendlyLabel = /^image:\s*$/i.test(parts[index - 1]?.trim() || "") ? "Open image" : label;
    return <Fragment key={index}><a href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer noopener" : undefined}>{friendlyLabel}</a>{trailing}</Fragment>;
  });
}

function attachmentUrl(messageId: string, attachmentId: string) {
  return `/api/admin/email/attachment?message_id=${encodeURIComponent(messageId)}&attachment_id=${encodeURIComponent(attachmentId)}`;
}

function renderEmailText(value: string, attachments: AdminEmailMessage["attachments"] = [], messageId = ""): ReactNode {
  const lines = cleanEmailBody(value).replace(/\r\n?/g, "\n").split("\n").filter((line) => {
    const trimmed = line.trim();
    if (!trimmed) return true;
    return !(/[{}]/.test(trimmed) && /(?:!important|font-size|padding(?:-|:)|text-align|line-height|display|width|height|color|background|border|margin|overflow|table|es-m-|es-header|es-footer)/i.test(trimmed));
  });
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (!paragraph.length) return;
    blocks.push(<p key={`p-${blocks.length}`}>{linkifyEmailBody(paragraph.join(" ").trim())}</p>);
    paragraph = [];
  };
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) { flush(); return; }
    const nextTrimmed = lines[index + 1]?.trim() || "";
    const imageMarker = trimmed.match(/^image:\s*(?:open image|image)?\s*$/i);
    const imageUrlAfterMarker = imageMarker && /^(?:https?:\/\/)[^\s]+$/i.test(nextTrimmed) ? nextTrimmed : "";
    const embeddedImage = trimmed.match(/^\[\[email-image:([^|]+)\|([^\]]*)\]\]$/i)
      || trimmed.match(/^image:\s*((?:https?:\/\/)[^\s]+)$/i)
      || (imageUrlAfterMarker ? [trimmed, imageUrlAfterMarker, "Embedded image"] : null);
    if (embeddedImage) {
      flush();
      const source = embeddedImage[1].replace(/^<|>$/g, "").trim();
      const cidName = source.replace(/^cid:/i, "").split("@")[0].toLowerCase();
      const inlineAttachment = /^cid:/i.test(source)
        ? attachments.find((file) => file.filename.toLowerCase() === cidName || file.filename.toLowerCase().startsWith(cidName))
        : undefined;
      let safeSource = inlineAttachment && messageId ? attachmentUrl(messageId, inlineAttachment.id) : "";
      if (!safeSource && /^\/api\//.test(source)) safeSource = source;
      if (!safeSource) try { const url = new URL(source); safeSource = /^(https?):$/.test(url.protocol) ? url.toString() : ""; } catch { safeSource = ""; }
      if (safeSource) blocks.push(<figure key={`img-${blocks.length}`} className={styles.embeddedImage}><img src={safeSource} alt={embeddedImage[2] || "Embedded image"} loading="lazy" /><figcaption><a href={safeSource} target="_blank" rel="noreferrer noopener">Open image in a new tab</a></figcaption></figure>);
      if (imageUrlAfterMarker) lines[index + 1] = "";
      return;
    }
    if (/^(?:[-*•]\s+|\d+[.)]\s+)/.test(trimmed)) {
      flush();
      blocks.push(<p key={`l-${blocks.length}`} className={styles.bodyListItem}>{linkifyEmailBody(trimmed)}</p>);
      return;
    }
    if (/^(?:[-_ ]*(?:original message|forwarded message)[-_ ]*)$/i.test(trimmed) || /^(?:from|sent|to|subject):\s/i.test(trimmed)) {
      flush();
      blocks.push(<p key={`m-${blocks.length}`} className={styles.forwardedMeta}>{linkifyEmailBody(trimmed)}</p>);
      return;
    }
    paragraph.push(trimmed);
  });
  flush();
  return blocks.length ? blocks : <p className={styles.bodyEmpty}>No message body</p>;
}

export default function AdminEmail({ initial }: { initial: AdminEmailMessage[] }) {
  const [items, setItems] = useState(initial.map(normalizeMessage));
  const [threadItems, setThreadItems] = useState<AdminEmailMessage[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [folder, setFolder] = useState<Folder>("inbox");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [folderCounts, setFolderCounts] = useState<Record<string, number>>({});
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingFolder, setLoadingFolder] = useState(false);
  const [sending, setSending] = useState<string | null>(null);
  const [replying, setReplying] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState<Record<string, string>>({});
  const [replyFiles, setReplyFiles] = useState<Record<string, File[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [showQuote, setShowQuote] = useState(false);
  const [composeMode, setComposeMode] = useState(false);
  const [composeTo, setComposeTo] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [composeFiles, setComposeFiles] = useState<File[]>([]);
  const [composeDraftId, setComposeDraftId] = useState<string | null>(null);
  const draftTimer = useRef<number | null>(null);
  const threadRequest = useRef(0);

  useEffect(() => { void refreshCounts(); }, []);

  const filtered = useMemo(() => items.filter((item) => filter === "all" || item.status === filter), [items, filter]);
  const groups = useMemo(() => {
    const map = new Map<string, AdminEmailMessage[]>();
    for (const item of filtered) map.set(threadKey(item), [...(map.get(threadKey(item)) || []), item]);
    return [...map.entries()].map(([key, messages]) => { const latest = messages.reduce((a, b) => messageTime(a) > messageTime(b) ? a : b); return { ...latest, threadKey: key, threadCount: messages.length, status: messages.some((m) => m.status === "unread") ? "unread" : latest.status }; }).sort((a, b) => messageTime(b) - messageTime(a));
  }, [filtered]);

  const selected = items.find((item) => item.id === selectedId) || threadItems.find((item) => item.id === selectedId) || null;
  const selectedThread = selected
    ? (threadItems.some((message) => message.id === selected.id)
      ? [...threadItems].sort((a, b) => messageTime(a) - messageTime(b))
      : [selected])
    : [];
  const folderTitle = folder[0].toUpperCase() + folder.slice(1);

  async function refreshCounts() { const response = await fetch("/api/admin/email?counts=1", { cache: "no-store" }).catch(() => null); const result = await response?.json().catch(() => ({})) as { counts?: Record<string, number> }; if (response?.ok && result.counts) setFolderCounts(result.counts); }

  async function loadFolder(nextFolder: Folder, nextOffset = 0, append = false, search = query) {
    threadRequest.current += 1; setFolder(nextFolder); setSelectedIds(new Set()); setSelectedId(null); setThreadItems([]); setReplying(null); setLoadingFolder(true);
    try {
      const params = new URLSearchParams({ folder: nextFolder, limit: "50", offset: String(nextOffset) }); if (search.trim()) params.set("search", search.trim());
      const response = await fetch(`/api/admin/email?${params}`, { cache: "no-store" }); const result = await response.json().catch(() => ({})) as { messages?: AdminEmailMessage[]; pagination?: { has_more?: boolean; next_offset?: number | null }; error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to load this folder.");
      const loaded = (result.messages || []).map(normalizeMessage); setItems((current) => append ? [...current, ...loaded] : loaded); setOffset(nextOffset); setHasMore(Boolean(result.pagination?.has_more)); void refreshCounts();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to load this folder."); } finally { setLoadingFolder(false); }
  }

  useEffect(() => { const timer = window.setTimeout(() => { if (query.trim() || query === "") void loadFolder(folder, 0, false, query); }, 450); return () => window.clearTimeout(timer); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  async function loadThread(id: string) {
    const request = ++threadRequest.current;
    const response = await fetch(`/api/admin/email?thread=1&id=${encodeURIComponent(id)}`, { cache: "no-store" }).catch(() => null);
    const result = await response?.json().catch(() => ({})) as { messages?: AdminEmailMessage[] };
    if (response?.ok && request === threadRequest.current) {
      setThreadItems((result.messages || []).map(normalizeMessage).sort((a, b) => messageTime(a) - messageTime(b)));
    }
  }

  async function update(id: string, payload: Record<string, string>) {
    try { const response = await fetch(`/api/admin/email?id=${encodeURIComponent(id)}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }); if (!response.ok) throw new Error("Unable to update this message."); if (payload.status) setItems((current) => current.map((item) => item.id === id ? { ...item, status: payload.status } : item)); void refreshCounts(); } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to update this message."); }
  }

  function select(item: AdminEmailMessage) { setSelectedId(item.id); setReplying(null); setShowQuote(false); setThreadItems([]); void loadThread(item.id); if (item.status === "unread") void update(item.id, { status: "read" }); }
  function toggleSelected(id: string) { setSelectedIds((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; }); }
  function clearSelection() { threadRequest.current += 1; setSelectedIds(new Set()); setSelectedId(null); setThreadItems([]); setReplying(null); }
  async function bulkMove(nextFolder: Folder) { for (const id of selectedIds) await update(id, { folder: nextFolder }); await loadFolder(folder, 0, false); }
  async function bulkPermanentDelete() {
    if (!window.confirm(`Delete ${selectedIds.size} selected message${selectedIds.size === 1 ? "" : "s"} permanently? This cannot be undone.`)) return;
    setSending("bulk-delete");
    try {
      const results = await Promise.all([...selectedIds].map((id) => fetch(`/api/admin/email?id=${encodeURIComponent(id)}&permanent=true`, { method: "DELETE" })));
      if (results.some((response) => !response.ok)) throw new Error("Some messages could not be deleted.");
      await loadFolder("trash", 0, false);
      setNotice("Messages permanently deleted");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to permanently delete messages."); }
    finally { setSending(null); }
  }
  async function restore(id: string) { try { const response = await fetch(`/api/admin/email?id=${encodeURIComponent(id)}&restore=1`, { method: "POST" }); if (!response.ok) throw new Error("Unable to restore this message."); await loadFolder("trash", 0, false); } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to restore this message."); } }
  async function remove(id: string, permanent = false) { if (!window.confirm(permanent ? "Delete this message forever?" : "Move this message to Trash?")) return; try { const response = await fetch(`/api/admin/email?id=${encodeURIComponent(id)}${permanent ? "&permanent=true" : ""}`, { method: "DELETE" }); if (!response.ok) throw new Error("Unable to delete this message."); await loadFolder(folder, 0, false); } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to delete this message."); } }

  function makeForm(to: string, subject: string, body: string, files: File[]) { const form = new FormData(); form.set("recipient_email", to); form.set("subject", subject); form.set("body", body); files.forEach((file) => form.append("attachments", file)); return form; }
  function makeMessageRequest(to: string, subject: string, body: string, files: File[]): RequestInit {
    if (files.length) return { method: "POST", body: makeForm(to, subject, body, files) };
    return { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ recipient_email: to, subject, body }) };
  }
  async function sendReply(item: AdminEmailMessage) { const body = (replyBody[item.id] || "").trim(); const recipient = messageRecipient(item, selectedThread.length ? selectedThread : [item]); if (!body) { setErrors((current) => ({ ...current, [item.id]: "Write a reply before sending." })); return; } if (!recipient || recipient === "Recipient unavailable") { setErrors((current) => ({ ...current, [item.id]: "The recipient could not be identified from this thread." })); return; } setSending(item.id); try { const response = await fetch(`/api/admin/email?id=${encodeURIComponent(item.id)}`, makeMessageRequest(recipient, `Re: ${item.subject || "Your message"}`, body, replyFiles[item.id] || [])); const result = await response.json().catch(() => ({})) as { error?: string }; if (!response.ok) throw new Error(result.error || "Unable to send reply."); setReplyBody((current) => ({ ...current, [item.id]: "" })); setReplyFiles((current) => ({ ...current, [item.id]: [] })); setReplying(null); setNotice("Reply sent"); await loadThread(item.id); void refreshCounts(); } catch (error) { setErrors((current) => ({ ...current, [item.id]: error instanceof Error ? error.message : "Unable to send reply." })); } finally { setSending(null); } }

  async function saveComposeDraft() { if (!composeTo.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(composeTo.trim())) return; const response = await fetch(`/api/admin/email${composeDraftId ? `?id=${encodeURIComponent(composeDraftId)}` : ""}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ recipient_email: composeTo.trim(), subject: composeSubject.trim(), body: composeBody }) }).catch(() => null); const result = await response?.json().catch(() => ({})) as { id?: string }; if (response?.ok && result.id) setComposeDraftId(result.id); }
  function scheduleDraftSave() { if (draftTimer.current) window.clearTimeout(draftTimer.current); draftTimer.current = window.setTimeout(() => { void saveComposeDraft(); }, 800); }
  async function sendNewMessage() { if (!composeTo.trim() || !composeBody.trim()) { setNotice("Enter a recipient and message before sending."); return; } setSending("compose"); try { const response = await fetch("/api/admin/email", makeMessageRequest(composeTo.trim(), composeSubject.trim(), composeBody.trim(), composeFiles)); const result = await response.json().catch(() => ({})) as { error?: string }; if (!response.ok) throw new Error(result.error || "Unable to send email."); setComposeMode(false); setComposeTo(""); setComposeSubject(""); setComposeBody(""); setComposeFiles([]); setComposeDraftId(null); setNotice("Sent successfully"); await loadFolder("sent", 0, false); } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to send email."); } finally { setSending(null); } }

  const allVisibleSelected = groups.length > 0 && groups.every((item) => selectedIds.has(item.id));
 return <div data-lenis-prevent data-density="compact" className={`email-inbox-surface ${styles.inbox} ${selected || composeMode ? `${styles.hasSelection} hasSelection` : ""}`}>
    <section className={`email-inbox-folder-panel ${styles.folderPanel}`} aria-label="Folders"><button type="button" className={`email-inbox-new-mail ${styles.newMail}`} onClick={() => { setComposeMode(true); setSelectedId(null); }}><PenLine size={16} />New mail</button><div className={`email-inbox-search ${styles.folderSearch}`}><Command size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search all mail" aria-label="Search all mail" /></div><nav className={`email-inbox-folders ${styles.folders}`} aria-label="Mail folders">{([["inbox", "Inbox", Mail], ["sent", "Sent", Reply], ["drafts", "Drafts", Mail], ["trash", "Trash", Trash2]] as const).map(([key, label, Icon]) => <button key={key} type="button" className={`email-inbox-folder-button ${folder === key ? "folderActive" : ""} ${folder === key ? styles.folderActive : ""}`} onClick={() => void loadFolder(key)}><Icon size={16} />{label}<span>{folderCounts[key] ?? 0}</span></button>)}</nav></section>
    <section className={`email-inbox-list-panel ${styles.listPanel}`} aria-label="Message list"><div className={styles.listToolbar}><strong>{folderTitle}</strong><div className={styles.listTools}><button className="email-filter-action" type="button" onClick={() => setFilter(filter === "all" ? "unread" : "all")}>{filter === "all" ? "All" : "Unread"}<ChevronDown size={14} /></button>{selectedIds.size > 0 && <>{folder === "trash" ? <button className="email-permanent-action" type="button" onClick={() => void bulkPermanentDelete()} disabled={sending === "bulk-delete"}><Trash2 size={14} />{sending === "bulk-delete" ? "Clearing…" : "Clear permanently"}</button> : <><button className="email-bulk-action" type="button" onClick={() => void bulkMove("trash")}><Trash2 size={14} />Trash</button><button className="email-clear-action" type="button" onClick={(event) => { event.stopPropagation(); clearSelection(); }}>Clear selection</button></>}</>}</div></div>{groups.length > 0 && <label className={styles.selectAll}><input type="checkbox" checked={allVisibleSelected} onChange={() => setSelectedIds(allVisibleSelected ? new Set() : new Set(groups.map((item) => item.id)))} /> Select all visible</label>}{loadingFolder ? <p className={styles.emptyList}>Loading messages…</p> : groups.length ? <ol className={styles.list}>{groups.map((item) => <li key={item.threadKey}><div className={`${styles.rowWrap} ${selectedIds.has(item.id) ? styles.bulkSelected : ""}`}><input className={styles.rowCheckbox} type="checkbox" checked={selectedIds.has(item.id)} onChange={() => toggleSelected(item.id)} aria-label={`Select ${item.subject || "message"}`} /><button type="button" aria-selected={selectedId === item.id} className={`${styles.row} ${selectedId === item.id ? styles.selectedRow : ""} ${item.status === "unread" ? styles.unread : ""}`} onClick={() => select(item)}><span className={styles.rowAvatar} style={{ background: avatarTone(item.sender_name) }}>{initials(item.sender_name)}</span><span className={styles.rowCopy}><span className={styles.rowTop}><strong>{item.sender_name}</strong><time>{item.threadCount > 1 ? `${item.threadCount} messages` : relativeTime(item.sent_at || item.received_at)}</time></span><span className={styles.rowSubject}>{item.subject || "(no subject)"}</span><span className={styles.rowPreview}>{item.body || "No message body"}</span></span><span className={`${styles.rowStatus} ${item.status === "replied" ? styles.statusReplied : ""}`}>{item.status}</span></button></div></li>)}</ol> : <p className={styles.emptyList}>No messages found.</p>}{hasMore && <button type="button" className={styles.loadMore} onClick={() => void loadFolder(folder, offset + 50, true)}>Load more</button>}</section>
    <section className={`email-inbox-detail-panel ${styles.detailPanel}`} aria-live="polite">{composeMode ? <div className={styles.composeView}><h2>New message</h2><label>To: <input value={composeTo} onChange={(event) => { setComposeTo(event.target.value); scheduleDraftSave(); }} placeholder="Recipient email" type="email" /></label><label>Subject: <input value={composeSubject} onChange={(event) => { setComposeSubject(event.target.value); scheduleDraftSave(); }} placeholder="Subject" /></label><textarea value={composeBody} onChange={(event) => { setComposeBody(event.target.value); scheduleDraftSave(); }} placeholder="Write your message…" rows={10} disabled={sending === "compose"} /><label className={styles.filePicker}><Paperclip size={15} />Attach files<input type="file" multiple onChange={(event) => setComposeFiles([...event.target.files || []])} /></label>{composeFiles.length > 0 && <p className={styles.attachmentHint}>{composeFiles.length} file(s) attached</p>}<div className={styles.replyActions}><button type="button" className={styles.primaryAction} onClick={() => void sendNewMessage()} disabled={sending === "compose"}>{sending === "compose" ? "Sending…" : "Send"}</button><button type="button" onClick={() => setComposeMode(false)}>Discard</button></div></div> : !selected ? <div className={styles.emptyDetail}><Mail size={28} strokeWidth={1.4} /><strong>Nothing selected</strong><p>Select an item to read</p></div> : <><div className={styles.detailHeader}><button type="button" className={styles.back} onClick={() => { threadRequest.current += 1; setSelectedId(null); setThreadItems([]); }} aria-label="Back to messages"><ArrowLeft size={17} /></button><div className={styles.detailTitleRow}><h2>{selected.subject || "(no subject)"}</h2>{selectedThread.length > 1 && <span className={styles.threadCount}>{selectedThread.length} messages</span>}</div><div className={styles.senderLine}><span className={styles.avatar} style={{ background: avatarTone(selected.sender_name) }}>{initials(selected.sender_name)}</span><span className={styles.senderIdentity}><strong>{selected.sender_name}</strong><a href={`mailto:${selected.sender_email}`}>&lt;{selected.sender_email}&gt;</a><small>To: {messageRecipient(selected, selectedThread)}</small></span><span className={`${styles.detailStatus} ${selected.status === "unread" ? styles.detailUnread : selected.status === "replied" ? styles.detailReplied : ""}`}>{selected.status}</span><time>{new Date(selected.sent_at || selected.received_at).toLocaleString()}</time></div></div><div data-lenis-prevent className={styles.detailScroll}><article className={styles.bodyArea}>{selectedThread.map((message, index) => { const body = splitQuote(message.body); return <section key={message.id} className={styles.threadMessage}>{index > 0 && <div className={styles.threadMessageMeta}><span className={styles.avatar} style={{ background: avatarTone(message.sender_name) }}>{initials(message.sender_name)}</span><strong>{message.sender_name}</strong><time>{new Date(message.sent_at || message.received_at).toLocaleString()}</time><span className={styles.threadRecipient}>To: {messageRecipient(message, selectedThread)}</span></div>}<div className={styles.bodyText}>{renderEmailText(body.main, message.attachments, message.id)}</div>{message.attachments?.map((file) => <a key={file.id} className={styles.attachmentLink} href={`/api/admin/email/attachment?message_id=${encodeURIComponent(message.id)}&attachment_id=${encodeURIComponent(file.id)}`}><Paperclip size={14} />{file.filename}</a>)}{index === selectedThread.length - 1 && body.quote && <div className={styles.quote}><button type="button" onClick={() => setShowQuote(!showQuote)}>{showQuote ? "Hide quoted text" : "Show quoted text"} <ChevronDown size={12} /></button>{showQuote && <div className={styles.quoteText}>{renderEmailText(body.quote, message.attachments, message.id)}</div>}</div>}</section>; })}</article></div>{replying === selected.id && <div className={styles.replyBox}><label>To: <input value={messageRecipient(selected, selectedThread)} readOnly /></label><textarea value={replyBody[selected.id] || ""} onChange={(event) => setReplyBody((current) => ({ ...current, [selected.id]: event.target.value }))} placeholder="Write your reply…" rows={6} /> <label className={styles.filePicker}><Paperclip size={15} />Attach files<input type="file" multiple onChange={(event) => setReplyFiles((current) => ({ ...current, [selected.id]: [...event.target.files || []] }))} /></label>{errors[selected.id] && <p className={styles.replyError}>{errors[selected.id]}</p>}<div className={styles.replyActions}><button type="button" className={styles.primaryAction} onClick={() => void sendReply(selected)} disabled={sending === selected.id}>{sending === selected.id ? "Sending…" : "Send"}</button><button type="button" onClick={() => setReplying(null)}>Discard</button></div></div>}{notice && <p className={styles.detailNotice} role="status">✓ {notice}</p>}<div className={styles.actionBar}><button type="button" className={styles.primaryAction} onClick={() => setReplying(replying === selected.id ? null : selected.id)}><Reply size={14} />{replying === selected.id ? "Close reply" : "Reply"}</button><button type="button" className={styles.ghostAction} onClick={() => void update(selected.id, { status: selected.status === "unread" ? "read" : "unread" })}>{selected.status === "unread" ? "Mark as read" : "Mark as unread"}</button><button type="button" className={styles.ghostAction} onClick={() => void update(selected.id, { status: "replied" })}><Check size={14} />Mark as replied</button>{folder === "trash" ? <><button type="button" className={styles.ghostAction} onClick={() => void restore(selected.id)}><RotateCcw size={14} />Restore</button><button type="button" className={styles.deleteAction} onClick={() => void remove(selected.id, true)}><Trash2 size={14} />Delete forever</button></> : <button type="button" className={styles.deleteAction} onClick={() => void remove(selected.id)}><Trash2 size={14} />Delete</button>}</div></>}</section>
  </div>;
}
