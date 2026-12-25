"use client";

import { useState } from "react";
import { ArrowRight, AtSign, BriefcaseBusiness, CheckCircle2, Code2, Copy, Send, Sparkles } from "lucide-react";
import { ReddyHoverAction } from "@/components/portfolio-ask";
import { ContactForm } from "@/components/contact-form";

const contactAddress = () => "contact@lokeshreddy.dev";
const profileAddress = () => "https://www.linkedin.com/in/lokeshreddy-v/";
const intents = [
  { code: "A", name: "Production GenAI & RAG architecture", detail: "Retrieval quality, evidence boundaries, and production design.", icon: Code2, subject: "A production GenAI system worth thinking through" },
  { code: "B", name: "Multi-agent orchestration & reliability", detail: "Bounded agents, tool permissions, and failure recovery.", icon: BriefcaseBusiness, subject: "A reliable agent system worth reviewing" },
  { code: "C", name: "Security gates & evaluation infrastructure", detail: "Prompt injection, auditability, release gates, and controls.", icon: Sparkles, subject: "A secure AI system worth evaluating" },
  { code: "D", name: "Executive / full-time technical advisory", detail: "Technical direction for teams shipping high-stakes AI.", icon: AtSign, subject: "A technical advisory conversation" },
] as const;

export default function ContactPage() {
  const [intent, setIntent] = useState("Production GenAI & RAG architecture");
  const selected = intents.find(item => item.name === intent) ?? intents[0];
  const [context, setContext] = useState("");
  const subject = encodeURIComponent(`${intent}: ${selected.subject}`);
  const body = encodeURIComponent(context.trim() ? `Hi Lokesh,\n\nI’m reaching out about ${intent.toLowerCase()}.\n\n${context.trim()}\n\nBest,` : `Hi Lokesh,\n\nI’d like to start a conversation about ${intent.toLowerCase()}.\n\nBest,`);
  const openEmail = () => { window.location.href = `mailto:${contactAddress()}?subject=${subject}&body=${body}`; };
  const copyAddress = () => { void navigator.clipboard?.writeText(contactAddress()); };

  return <main className="contact-atelier-page">
    <section className="shell atelier-hero" aria-label="Contact introduction">
      <div className="atelier-hero-copy"><p className="atelier-label">CONTACT / PRIVATE DISPATCH</p><h1>Bring the problem.<br /><em>Leave with a next step.</em></h1><p className="atelier-hero-lede">A direct pipeline for institutional advisory, production GenAI architecture reviews, and high-stakes agentic system deployment.</p></div>
      <aside className="atelier-hero-panel"><span className="atelier-label">DIRECT ROUTE</span><h2>See the work behind the systems.</h2><p>Explore my professional background, current work, and technical writing on LinkedIn.</p><div className="atelier-profile-cta"><div><strong>Lokesh Reddy V.</strong><span>Generative AI Engineer</span></div><a href={profileAddress()} target="_blank" rel="noreferrer noopener">View LinkedIn profile <ArrowRight size={14} /></a></div><div className="atelier-email-cta"><div><strong>DIRECT EMAIL</strong><a href={`mailto:${contactAddress()}`}>{contactAddress()}</a></div><button type="button" onClick={copyAddress}><Copy size={14} /> Copy</button></div></aside>
    </section>

    <section className="shell atelier-masthead" aria-label="Dispatch metadata">
      <div className="atelier-badge"><i /> PRIVATE DISPATCH {"//"} DIRECT ADVISORY CHANNEL</div>
      <div className="atelier-audit"><span>LATENCY: DETERMINISTIC</span><span>ENCRYPTION: END-TO-END</span><span>DISPATCH JURISDICTION: US-EAST</span></div>
    </section>

    <section className="shell atelier-ledger" aria-label="Technical counsel intake">
      <aside className="atelier-coordinate-rail">
        <div className="atelier-seal" aria-label="Lokesh Reddy V monogram"><span>LRV</span><small>{"//"} 2026</small></div>
        <p className="atelier-label">DIRECT ROUTING</p>
        <h2>Institutional coordinates.</h2>
        <dl className="atelier-coordinates">
          <div><dt>PRINCIPAL</dt><dd>Lokesh Reddy V.</dd></div>
          <div><dt>PRIVATE CHANNEL</dt><dd><a href={`mailto:${contactAddress()}`}>{contactAddress()}</a></dd></div>
          <div><dt>PGP FINGERPRINT</dt><dd>VERIFIED KEY // AVAILABLE ON REQUEST</dd></div>
          <div><dt>RESPONSE SLA</dt><dd>&lt; 24 HOURS</dd></div>
        </dl>
        <div className="atelier-rail-note"><span>ROUTING NOTE</span><p>Messages remain under your control until you choose to transmit them. Include only the context needed for a useful first response.</p></div>
      </aside>

      <div className="atelier-dossier">
        <section className="dossier-block dossier-brief">
          <div className="dossier-heading"><span>04 / PROJECT BRIEF &amp; PARAMETERS</span><small>OPTIONAL CONTEXT BUILDER</small></div>
          <p>Give one or two sentences. This text stays in your browser until you choose to send it.</p>
          <textarea value={context} onChange={event => setContext(event.target.value)} placeholder="Describe the system, decision, or technical question that needs a useful first response…" />
          <div className="brief-footer"><span>{context.length}/600 · LOCAL DRAFT</span><button className="atelier-secondary-action" type="button" onClick={openEmail}><Send size={14} /> Open prepared email <ArrowRight size={14} /></button></div>
        </section>

        <ContactForm intent={intent} intentOptions={intents.map(item => item.name)} onIntentChange={setIntent} initialMessage={context} />
      </div>
    </section>

    <section className="shell atelier-next"><div><p className="atelier-label">WHAT HAPPENS NEXT</p><h2>Clear context. Direct response. No form funnel.</h2><ReddyHoverAction scope="contact and collaboration" question="Explain what makes a strong first message to Lokesh and suggest what context to include." /></div><div className="atelier-next-list"><div><CheckCircle2 /><span><strong>Context first</strong><small>Your selected scope guides the opening.</small></span></div><div><CheckCircle2 /><span><strong>Private routing</strong><small>Your message is routed to Lokesh’s private inbox.</small></span></div><div><CheckCircle2 /><span><strong>Useful reply</strong><small>Technical conversations can start at the right altitude.</small></span></div></div></section>
  </main>;
}
