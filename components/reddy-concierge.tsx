"use client";

import { FormEvent, Fragment, useEffect, useRef, useState } from "react";

type Source = { title: string; url: string };
type Message = { role: "user" | "assistant"; content: string; sources?: Source[] };
const welcome = "Hi — I’m Reddy. I can give you a quick tour, unpack a project, or explain the engineering decisions behind the work. What would you like to explore?";
const conversationKey = "reddy-conversation-v3";

function isInternalReddyNarration(value: string) {
  return /(?:the user is asking|the user is in|currently viewing|according to (?:the )?(?:portfolio|data)|i should (?:give|start|suggest|recall)|i need to (?:recall|remember|provide)|first,? i need|i must avoid|the question is specifically|from the data|authoritative public portfolio|general visitor mode|i might suggest|keep it clear and navigational|i should keep)/i.test(value);
}

const linkPattern = /(https?:\/\/[^\s<]+|\/(?:projects|experience|how-i-build|contact|resume|about)(?:\/[^\s<]*)?)/gi;

function renderMessage(content: string) {
  return content.split(linkPattern).map((part, index) => {
    if (!/^https?:\/\//i.test(part) && !/^\/(?:projects|experience|how-i-build|contact|resume|about)/i.test(part)) {
      return <Fragment key={`text-${index}`}>{part}</Fragment>;
    }
    const cleanUrl = part.replace(/[),.!?;:]+$/g, "");
    const trailing = part.slice(cleanUrl.length);
    return <Fragment key={`link-${index}`}><a href={cleanUrl} target="_blank" rel="noreferrer noopener">{cleanUrl}</a>{trailing}</Fragment>;
  });
}

export default function ReddyConcierge() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("general");
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: welcome }]);
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoredRef = useRef(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(conversationKey);
      if (saved) {
        const parsed = JSON.parse(saved) as { messages?: Message[]; mode?: string };
        if (Array.isArray(parsed.messages) && parsed.messages.length) {
          const cleanedMessages = parsed.messages.filter((message) => (message.role === "user" || message.role === "assistant") && typeof message.content === "string" && !isInternalReddyNarration(message.content)).slice(-24);
          queueMicrotask(() => setMessages(cleanedMessages));
        }
        if (parsed.mode === "general" || parsed.mode === "recruiter" || parsed.mode === "manager") queueMicrotask(() => setMode(parsed.mode as string));
      }
    } catch {
      // A broken local conversation should never prevent Reddy from opening.
    }
    restoredRef.current = true;
  }, []);

  useEffect(() => {
    if (!restoredRef.current) return;
    try {
      sessionStorage.setItem(conversationKey, JSON.stringify({ messages: messages.slice(-24), mode }));
    } catch {
      // Session storage is intentionally best-effort and local to this device.
    }
  }, [messages, mode]);

  useEffect(() => {
    const node = messagesRef.current;
    if (node) node.scrollTop = node.scrollHeight;
    if (open) inputRef.current?.focus();
  }, [messages, pending, open]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    const openWithQuestion = (event: Event) => {
      const question = (event as CustomEvent<{ question?: string }>).detail?.question;
      setOpen(true);
      if (question) setDraft(question);
    };
    window.addEventListener("reddy:copilot", openWithQuestion);
    return () => window.removeEventListener("reddy:copilot", openWithQuestion);
  }, []);

  async function sendMessage(content: string) {
    if (!content || pending) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setDraft("");
    setPending(true);
    try {
      const response = await fetch("/api/proof", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ page: window.location.pathname, mode, messages: next.map((message) => ({ role: message.role, content: message.content })) }) });
      const payload = (await response.json().catch(() => ({}))) as { reply?: string; error?: string; sources?: Source[] };
      if (!response.ok && !payload.error) throw new Error("Reddy request failed");
      const reply = payload.reply && !isInternalReddyNarration(payload.reply) ? payload.reply : "I can give you a concise overview of Lokesh’s work, experience, and projects. What would you like to know?";
      setMessages((current) => [...current, { role: "assistant", content: reply || payload.error || "The concierge is unavailable right now.", sources: payload.sources }]);
    } catch {
      setMessages((current) => [...current, { role: "assistant", content: "The concierge is unavailable right now. Please use the contact page instead." }]);
    } finally { setPending(false); }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void sendMessage(draft.trim());
  }

  return <div id="reddy-concierge-root" className="reddy-premium-root">
    {!open && <div className="reddy-premium-launch"><div className="reddy-premium-greeting-shell"><button className="reddy-premium-greeting" type="button" onClick={() => setOpen(true)}>Questions about Lokesh? <strong>Ask Reddy</strong></button></div><button className="reddy-premium-avatar" type="button" aria-label="Open Reddy concierge" onClick={() => setOpen(true)}><span>R</span></button></div>}
    {open && <aside className="reddy-premium-panel" aria-label="Reddy concierge">
      <header className="reddy-premium-header"><div><span className="reddy-panel-mark lrv-wordmark" aria-label="Lokesh Reddy V"><span>L</span><span>R</span><span className="lrv-wordmark-v">V</span></span></div><button type="button" className="reddy-premium-close" onClick={() => setOpen(false)} aria-label="Close Reddy">×</button></header>
      <div className="reddy-premium-toolbar"><label>VIEW AS <select value={mode} onChange={(event) => setMode(event.target.value)}><option value="general">GENERAL</option><option value="recruiter">RECRUITER</option><option value="manager">MANAGER</option></select></label><a href="/how-i-build/reddy">How I’m tested</a></div>
      <div ref={messagesRef} data-lenis-prevent className="reddy-premium-messages" aria-live="polite">{messages.map((message, index) => <div className={`reddy-premium-message ${message.role}`} key={`${message.role}-${index}`}><span>{message.role === "assistant" ? "REDDY" : "YOU"}</span><p>{renderMessage(message.content)}</p>{message.sources?.length ? <ul className="reddy-sources" aria-label="Sources">{message.sources.map((item) => <li key={item.url}><a href={item.url}>{item.title}</a></li>)}</ul> : null}</div>)}{pending && <div className="reddy-premium-message assistant"><span>REDDY</span><p className="reddy-premium-loading">thinking<span>···</span></p></div>}</div>
      <form className="reddy-premium-form" onSubmit={submit}><input ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about the portfolio…" aria-label="Ask Reddy" /><button type="submit" disabled={pending}>{pending ? "…" : "SEND"}</button></form>
    </aside>}
  </div>;
}
