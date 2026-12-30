"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Database, FileCheck2, KeyRound, Pause, Play, Radar, Route, Search, ShieldCheck, Sparkles } from "lucide-react";

const stages = [
  { name:"Input boundary", icon:ShieldCheck, summary:"Keep instructions and user text apart.", detail:"Personal data is removed, attempts to override the rules are detected, and the request is given a risk level before anything else runs.", control:"Input rules", risk:"Injected instructions and leaked data" },
  { name:"Intent router", icon:Route, summary:"Pick a limited path for the task.", detail:"The request goes to search, a fixed workflow, an approved tool, a follow-up question or a refusal. Risky actions need their conditions met first.", control:"Fixed set of routes", risk:"The system doing more than it should" },
  { name:"Hybrid retrieval", icon:Search, summary:"Gather evidence that can be traced.", detail:"Search by meaning and by exact words, filtered by what this person may see and how recent the document is.", control:"Access-controlled search", risk:"Old or restricted material" },
  { name:"Reranking", icon:Radar, summary:"Keep what is useful, not just similar.", detail:"A second model scores each passage, duplicates are removed, and the request stops here if the evidence is too weak.", control:"Minimum relevance score", risk:"Irrelevant context" },
  { name:"Model gateway", icon:Sparkles, summary:"Call the model in a controlled way.", detail:"Only approved models, with a set output format, a limited amount of context, time and cost limits, and the model version recorded.", control:"One gateway for every call", risk:"Unsupported answers" },
  { name:"Validation", icon:FileCheck2, summary:"Check the answer before it goes out.", detail:"Format, claims, citations and policy are checked. If the support is too thin, the system declines or asks a person.", control:"Rule-based checks", risk:"Invented facts or broken output" },
  { name:"Audit & operations", icon:Database, summary:"Record what happened.", detail:"Each request keeps its versions, decisions, sources, speed, cost and feedback, with sensitive values removed.", control:"Redacted log", risk:"Behaviour nobody can explain" },
] as const;

export default function RequestPath() {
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

  return <>
    <section className="shell architecture-controls" aria-label="Architecture controls">
      <div className="architecture-mode"><button className={overlay === "system" ? "is-active" : ""} onClick={() => setOverlay("system")}>System view</button><button className={overlay === "security" ? "is-active" : ""} onClick={() => setOverlay("security")}>Security overlay</button></div>
      <div className="architecture-control-actions"><button className="architecture-replay" onClick={() => setPlaying((value) => !value)} aria-pressed={playing}>{playing ? <Pause size={14} /> : <Play size={14} />}{playing ? "Pause" : "Play all steps"}</button><span>Example design</span></div>
    </section>

    <section className={`shell architecture-network ${overlay} ${playing ? "is-playing" : ""} active-${active + 1}`} aria-label="Architecture stages">
      {stages.map((stage, index) => { const StageIcon = stage.icon; const isActive = active === index; return <div key={stage.name} className={`architecture-node-wrap architecture-node-wrap-${index + 1}`}><button className={`architecture-node architecture-node-${index + 1} ${isActive ? "is-active" : ""}`} onClick={() => { setActive(index); setPlaying(false); }} onMouseEnter={() => setActive(index)} aria-pressed={isActive}><span className="architecture-node-index">{String(index + 1).padStart(2, "0")}</span><span className="architecture-node-tag">{index < 2 ? "BOUNDARY" : index < 4 ? "EVIDENCE" : index < 6 ? "RELEASE" : "OPERATIONS"}</span><span className="architecture-node-heading"><StageIcon aria-hidden="true" />{stage.name}</span><span className="architecture-node-summary">{stage.summary}</span></button></div>; })}
      <section className="architecture-inspector" aria-live="polite" aria-label={`Details for ${activeStage.name}`}><div className="architecture-inspector-main"><div className="architecture-inspector-kicker"><ActiveStageIcon aria-hidden="true" />STEP · {String(active + 1).padStart(2, "0")}</div><h2>{activeStage.name}</h2><p>{activeStage.detail}</p></div><div className="architecture-inspector-facts"><div><small>CONTROL</small><strong>{activeStage.control}</strong></div><div><small>GUARDS AGAINST</small><strong>{activeStage.risk}</strong></div>{overlay === "security" && <div className="architecture-inspector-security"><KeyRound size={13} />Security check at this step</div>}<a href={active < 2 ? "#attack" : "/projects/regulatory-intelligence-platform"}>See it in use <ArrowRight size={13} /></a></div></section>
    </section>
  </>;
}
