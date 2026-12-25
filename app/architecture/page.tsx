"use client";
import { NativeAppEvidence } from "@/components/native-app-evidence";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Database, FileCheck2, KeyRound, Pause, Play, Radar, Route, Search, ShieldCheck, Sparkles } from "lucide-react";
import { ReddyHoverAction } from "@/components/portfolio-ask";

const stages = [
  { name:"Input boundary", icon:ShieldCheck, summary:"Separate trusted instructions from user-controlled input.", detail:"Classify data, redact sensitive values, detect instruction override attempts, and assign a request policy before orchestration.", control:"Policy engine + PII boundary", risk:"Injection and data leakage" },
  { name:"Intent router", icon:Route, summary:"Choose a bounded path based on task and risk.", detail:"Route to retrieval, structured workflow, approved tool, clarification, or refusal. High-impact actions require deterministic preconditions.", control:"Schema-bound routing", risk:"Over-broad autonomy" },
  { name:"Hybrid retrieval", icon:Search, summary:"Build a traceable evidence set.", detail:"Combine semantic and keyword search with query expansion, metadata policy filters, freshness checks, and document-level authorization.", control:"ACL-aware retrieval", risk:"Stale or unauthorized context" },
  { name:"Reranking", icon:Radar, summary:"Prioritize useful evidence, not just similar text.", detail:"Re-score candidate chunks, enforce diversity, remove duplicates, and stop when evidence quality falls below threshold.", control:"Relevance threshold", risk:"Noisy context" },
  { name:"Model gateway", icon:Sparkles, summary:"Constrain generation through a controlled interface.", detail:"Use approved deployments, structured outputs, bounded context, timeouts, cost controls, and model-version tracking.", control:"Gateway policy", risk:"Unsupported output" },
  { name:"Validation", icon:FileCheck2, summary:"Check the answer before release.", detail:"Validate schema, claims, citations, policy, tool results, and evidence coverage. Refuse or escalate when support is insufficient.", control:"Deterministic validators", risk:"Hallucination or schema drift" },
  { name:"Audit & operations", icon:Database, summary:"Make behavior observable and replayable.", detail:"Record request IDs, versions, decisions, retrieval lineage, latency, tokens, guardrail outcomes, feedback, and release regressions.", control:"Redacted audit trace", risk:"Unexplained production behavior" },
] as const;

const records = [
  ["ADR-01", "Hybrid retrieval", "Semantic recall plus exact-match resilience for acronyms, identifiers, and policy language."],
  ["ADR-02", "Rerank before generation", "Spend model context on the strongest evidence, not the nearest embeddings."],
  ["ADR-03", "Deterministic validation", "Use code for enforceable policies, schemas, citations, and authorization boundaries."],
  ["ADR-04", "Workflow before agent", "Expand autonomy only when a bounded graph cannot express the task safely."],
];

export default function ArchitecturePage() {
  const [active, setActive] = useState(2);
  const [overlay, setOverlay] = useState<"system" | "security">("system");
  const [playing, setPlaying] = useState(false);
  const activeStage = stages[active];
  const ActiveStageIcon = activeStage.icon;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % stages.length), 1500);
    return () => window.clearInterval(timer);
  }, [playing]);

  return <main className="architecture-page">
    <div className="architecture-annotation-band" aria-hidden="true"><span>INPUT / TRUST</span><span>ROUTE / POLICY</span><span>RETRIEVE / EVIDENCE</span><span>GENERATE / CONTROL</span><span>OBSERVE / REPLAY</span></div>
    <header className="architecture-intro shell">
      <p className="architecture-kicker">ARCHITECTURE EXPLORER</p>
      <h1>A production request is a controlled journey.</h1>
      <p className="architecture-intro-copy">Inspect each stage, replay the request path, then switch to the security overlay to see trust boundaries and control points.</p>
    </header>

    <section className="shell architecture-controls" aria-label="Architecture controls">
      <div className="architecture-mode"><button className={overlay === "system" ? "is-active" : ""} onClick={() => setOverlay("system")}>System view</button><button className={overlay === "security" ? "is-active" : ""} onClick={() => setOverlay("security")}>Security overlay</button></div>
      <div className="architecture-control-actions"><button className="architecture-replay" onClick={() => setPlaying((value) => !value)} aria-pressed={playing}>{playing ? <Pause size={14} /> : <Play size={14} />}{playing ? "Pause replay" : "Replay request"}</button><span>REFERENCE ARCHITECTURE · SYNTHETIC</span></div>
    </section>

    <section className={`shell architecture-network ${overlay} ${playing ? "is-playing" : ""} active-${active + 1}`} aria-label="Architecture stages">
      <svg className="architecture-orbit-lines" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <g className="architecture-radials">{[245,342,557,733,733,557,342].map((y, index) => <line key={`radial-${index}`} className={`architecture-radial architecture-radial-${index + 1}`} x1="500" y1="500" x2={[500,699,748,625,375,252,301][index]} y2={y} />)}</g>
        <g className="architecture-peripherals">{[[500,245,699,342],[699,342,748,557],[748,557,625,733],[625,733,375,733],[375,733,252,557],[252,557,301,342],[301,342,500,245]].map(([x1,y1,x2,y2], index) => <line key={`peripheral-${index}`} className={`architecture-peripheral architecture-peripheral-${index + 1}`} x1={x1} y1={y1} x2={x2} y2={y2} />)}</g>
        <circle className="architecture-orbit-center" cx="500" cy="500" r="3" />
      </svg>
      {stages.map((stage, index) => { const StageIcon = stage.icon; const isActive = active === index; return <div key={stage.name} className={`architecture-node-wrap architecture-node-wrap-${index + 1}`}><button className={`architecture-node architecture-node-${index + 1} ${isActive ? "is-active" : ""}`} onClick={() => { setActive(index); setPlaying(false); }} onMouseEnter={() => setActive(index)} aria-pressed={isActive}><span className="architecture-node-index">{String(index + 1).padStart(2, "0")}</span><span className="architecture-node-tag">{index < 2 ? "BOUNDARY" : index < 4 ? "EVIDENCE" : index < 6 ? "RELEASE" : "OPERATIONS"}</span><span className="architecture-node-heading"><StageIcon aria-hidden="true" />{stage.name}</span><span className="architecture-node-summary">{stage.summary}</span></button></div>; })}
      <section className="architecture-inspector" aria-live="polite" aria-label={`Details for ${activeStage.name}`}><div className="architecture-inspector-main"><div className="architecture-inspector-kicker"><ActiveStageIcon aria-hidden="true" />ACTIVE STAGE · {String(active + 1).padStart(2, "0")}</div><h2>{activeStage.name}</h2><p>{activeStage.detail}</p></div><div className="architecture-inspector-facts"><div><small>CONTROL</small><strong>{activeStage.control}</strong></div><div><small>PRIMARY RISK</small><strong>{activeStage.risk}</strong></div>{overlay === "security" && <div className="architecture-inspector-security"><KeyRound size={13} />Trust boundary active</div>}<a href={active < 2 ? "/security" : "/projects/regulatory-intelligence-platform"}>See implementation pattern <ArrowRight size={13} /></a></div></section>
    </section>

    <section className="shell architecture-records"><div className="architecture-records-heading"><div><p>DECISION RECORDS</p><h2>Why this shape?</h2></div></div><div className="architecture-record-grid">{records.map(([id, title, text]) => <article key={id}><span>{id}</span><h3>{title}</h3><p>{text}</p><Check aria-hidden="true" /><ReddyHoverAction scope={title} question={`Explain ${title} from the Architecture page with its trade-off and an example from Lokesh's work.`} /></article>)}</div></section>
  <NativeAppEvidence architecture /></main>;
}
