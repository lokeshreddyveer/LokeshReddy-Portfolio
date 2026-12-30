"use client";

import { useState } from "react";
import { ArrowRight, AtSign, BriefcaseBusiness, Code2, Copy, Download, Send, Sparkles } from "lucide-react";

const contactAddress = () => "contact@lokeshreddy.dev";
const profileAddress = () => "https://www.linkedin.com/in/lokeshreddy-v/";
const intents = [
  { code: "A", name: "A job opportunity", detail: "A role you are hiring for or want to discuss.", icon: Code2, subject: "A role to discuss" },
  { code: "B", name: "Search over your documents", detail: "Finding answers in your own material, with sources.", icon: BriefcaseBusiness, subject: "Search over our documents" },
  { code: "C", name: "Agents, testing or security", detail: "Making a system behave, and proving that it does.", icon: Sparkles, subject: "Agents, testing or security" },
  { code: "D", name: "Something else", detail: "Advice, collaboration or a question.", icon: AtSign, subject: "A question for you" },
] as const;

export default function ContactPage() {
  const [intent, setIntent] = useState<string>(intents[0].name);
  const selected = intents.find(item => item.name === intent) ?? intents[0];
  const [context, setContext] = useState("");
  const subject = encodeURIComponent(`${intent}: ${selected.subject}`);
  const body = encodeURIComponent(context.trim() ? `Hi Lokesh,\n\nI’m writing about: ${intent}.\n\n${context.trim()}\n\nBest,` : `Hi Lokesh,\n\nI’d like to talk about: ${intent}.\n\nBest,`);
  const openEmail = () => { window.location.href = `mailto:${contactAddress()}?subject=${subject}&body=${body}`; };
  const [copied, setCopied] = useState(false);
  const copyAddress = () => { void navigator.clipboard?.writeText(contactAddress()).then(() => setCopied(true)); };

  return <main className="contact-page shell">
    <header className="contact-head">
      <h1>Get in touch</h1>
      <p>Choose a topic and add a line or two. Your email app opens with the message filled in, and nothing is sent until you send it. Or write straight to <a href={`mailto:${contactAddress()}`}>{contactAddress()}</a>.</p>
    </header>

    <div className="contact-layout">
      <form className="letter" onSubmit={event => { event.preventDefault(); openEmail(); }}>
        <fieldset>
          <legend><b>1</b> What is it about?</legend>
          <div className="topics">
            {intents.map(({ name, detail, icon: Icon }) => <label key={name} className={name === intent ? "is-picked" : ""}>
              <input type="radio" name="topic" checked={name === intent} onChange={() => setIntent(name)} />
              <Icon size={20} aria-hidden="true" />
              <span><strong>{name}</strong><small>{detail}</small></span>
            </label>)}
          </div>
        </fieldset>
        <label className="letter-note" htmlFor="note"><b>2</b> A line or two <small>optional</small></label>
        <textarea id="note" maxLength={600} value={context} onChange={event => setContext(event.target.value)} placeholder="What are you working on?" />
        <div className="letter-send">
          <span><b>3</b> Send it from your email</span>
          <button className="button" type="submit"><Send size={16} aria-hidden="true" /> Open the email</button>
        </div>
      </form>

      <aside className="postcard">
        <h2>Or write to me directly</h2>
        <a className="postcard-mail" href={`mailto:${contactAddress()}`}>{contactAddress()}</a>
        <button type="button" onClick={copyAddress}><Copy size={14} aria-hidden="true" /> {copied ? "Copied" : "Copy address"}</button>
        <p>Lokesh Reddy V. · Generative AI Engineer · United States · Open to new roles</p>
        <a className="button outline" href="/resume/Lokesh_Reddy_V_Generative_AI_Engineer.pdf" download><Download size={16} aria-hidden="true" /> Download résumé</a>
        <a href={profileAddress()} target="_blank" rel="noreferrer noopener">LinkedIn profile <ArrowRight size={14} aria-hidden="true" /></a>
      </aside>
    </div>
  </main>;
}
