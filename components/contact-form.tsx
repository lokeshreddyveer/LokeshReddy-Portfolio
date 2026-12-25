"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

type ContactFormProps = {
  intent: string;
  intentOptions: readonly string[];
  onIntentChange: (intent: string) => void;
  initialMessage?: string;
};

export function ContactForm({ intent, intentOptions, onIntentChange, initialMessage = "" }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, company, role, website_url: websiteUrl, subject, message, intent, website }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Unable to send your message.");
      setState("success");
      setName("");
      setEmail("");
      setCompany("");
      setRole("");
      setWebsiteUrl("");
      setSubject("");
      setMessage("");
    } catch (submitError) {
      setState("error");
      setError(submitError instanceof Error ? submitError.message : "Unable to send your message.");
    }
  }

  if (state === "success") {
    return (
      <div className="native-contact-form contact-form-success" role="status">
        <CheckCircle2 size={28} />
        <p className="kicker">MESSAGE RECEIVED</p>
        <h2>It’s in Lokesh’s inbox.</h2>
        <p>I’ll reply at contact@lokeshreddy.dev. You can also send another message whenever you need.</p>
        <button className="button outline" type="button" onClick={() => setState("idle")}>Send another message</button>
      </div>
    );
  }

  return (
    <div className="native-contact-form">
      <div className="native-contact-form-head">
        <div>
          <p className="kicker">DIRECT SITE FORM</p>
          <h2>Send it straight to Lokesh.</h2>
          <p>Share the context that matters and send it directly to Lokesh’s private inbox.</p>
        </div>
        <label className="contact-intent-picker"><span>CONVERSATION TYPE</span><select value={intent} onChange={event => onIntentChange(event.target.value)} aria-label="Conversation type">{intentOptions.map(option => <option key={option} value={option}>{option}</option>)}</select></label>
      </div>
      <form onSubmit={submit}>
        <div className="native-contact-fields">
          <label><span>Your name</span><input required maxLength={100} value={name} onChange={event => setName(event.target.value)} autoComplete="name" placeholder="Lokesh Reddy" /></label>
          <label><span>Your email</span><input required type="email" maxLength={254} value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" /></label>
          <label><span>Company or organization <em>Optional</em></span><input maxLength={160} value={company} onChange={event => setCompany(event.target.value)} autoComplete="organization" placeholder="Your organization" /></label>
          <label><span>Role or area <em>Optional</em></span><input maxLength={160} value={role} onChange={event => setRole(event.target.value)} placeholder="Hiring manager, founder, engineer…" /></label>
        </div>
        <div className="native-contact-fields">
          <label><span>Subject</span><input required maxLength={200} value={subject} onChange={event => setSubject(event.target.value)} placeholder={`${intent} conversation`} /></label>
          <label><span>LinkedIn or website <em>Optional</em></span><input type="url" maxLength={500} value={websiteUrl} onChange={event => setWebsiteUrl(event.target.value)} placeholder="https://…" /></label>
        </div>
        <label><span>Message</span><textarea required maxLength={5000} value={message} onChange={event => setMessage(event.target.value)} placeholder="Tell me what you’re working on and where a useful reply would help…" /></label>
        <label className="native-contact-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)} /></label>
        <div className="native-contact-form-footer">
          <span aria-live="polite">{state === "sending" ? "> VERIFYING INTEGRITY OF TECHNICAL BRIEF... [VALID]" : "STATUS: AWAITING AUTHORIZED PAYLOAD"}</span>
          <button className="button" type="submit" disabled={state === "sending"}><Send size={16} />{state === "sending" ? " ROUTING…" : " TRANSMIT DOSSIER ➔"}</button>
        </div>
        {state === "error" && <p className="native-contact-error" role="alert">{error}</p>}
      </form>
    </div>
  );
}
