"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, ChevronRight, CircleDot, Database, GitBranch, LockKeyhole, Radar, Search, ShieldCheck, Sparkles, X } from "lucide-react";
import { projects } from "@/lib/portfolio";
import { ReddyHoverAction } from "@/components/portfolio-ask";

type StudyId = "orient" | "systems" | "evidence" | "risk";
const studies: Array<{ id: StudyId; index: string; title: string; note: string; icon: typeof Search }> = [
  { id: "orient", index: "01", title: "Orient", note: "See the work at a glance", icon: Radar },
  { id: "systems", index: "02", title: "Systems", note: "Follow a decision through the stack", icon: GitBranch },
  { id: "evidence", index: "03", title: "Evidence", note: "Connect claims to outcomes", icon: Database },
  { id: "risk", index: "04", title: "Risk", note: "Inspect the control surface", icon: ShieldCheck },
];
const signals = [["Retrieval", "Hybrid search, reranking, scoped indexes"], ["Orchestration", "Bounded workflows over open-ended loops"], ["Evaluation", "Release gates, traces, and regression evidence"], ["Security", "Authorization, redaction, and injection defense"]];
const proof = [{ label: "TIME TO ANSWER", value: "45+ → <4", detail: "minutes per query" }, { label: "REGRESSIONS", value: "−67%", detail: "post-deployment" }, { label: "PROVISIONING", value: "−60%", detail: "cycle time" }];
const moduleDetails: Record<string, { detail: string }> = {
  "Role-Fit Lens": { detail: "Translate a target role into the specific evidence a reviewer should inspect first." },
  "Decision Simulator": { detail: "Compare architecture choices and see how retrieval, orchestration, and review gates change the system." },
  "Naive vs Production": { detail: "Expose the control layers that separate a convincing demo from a dependable production workflow." },
  "Architecture Evolution": { detail: "Follow a system from prototype to controlled production and inspect the decision behind each transition." },
  "RAG Control Room": { detail: "Inspect the retrieval path: chunking, filters, ranking, grounding, and answer validation." },
  "Evidence Graph": { detail: "Trace a claim from the system decision that produced it to the measurable outcome it supports." },
  "Readiness Scorecard": { detail: "Review the evidence, controls, and open risks that determine whether a system is ready to ship." },
  "Proof Receipt": { detail: "Create a compact, portable summary of the system, outcomes, and evidence reviewed." },
  "Incident Replay": { detail: "Walk through a failure, identify the first broken boundary, and inspect the recovery path." },
  "Security Review": { detail: "Inspect identity, authorization, data boundaries, prompt-injection defense, and auditability." },
  "Failure Library": { detail: "Study recurring failure modes and the controls that turn them into observable, recoverable events." },
  "Recruiter Brief": { detail: "Generate a concise, evidence-led summary of the strongest relevant work for a hiring conversation." },
  "Skill Constellation": { detail: "Connect technologies to the systems, responsibilities, and outcomes where they were actually used." },
  "90-Second Tour": { detail: "Take a fast guided tour through the portfolio’s strongest systems, decisions, and proof points." },
  "Interview Generator": { detail: "Turn the evidence into focused questions for recruiter, engineering manager, architect, or security review." },
};
const roomModules: Record<StudyId, Array<{ no: string; title: string; note: string }>> = {
  orient: [
    { no: "01", title: "Role-Fit Lens", note: "Match a role to evidence" },
    { no: "07", title: "90-Second Tour", note: "A guided technical brief" },
    { no: "08", title: "Interview Generator", note: "Ask evidence-led questions" },
  ],
  systems: [
    { no: "02", title: "Decision Simulator", note: "Configure the architecture" },
    { no: "04", title: "Naive vs Production", note: "Reveal the control layers" },
    { no: "09", title: "Architecture Evolution", note: "Prototype to controlled" },
    { no: "10", title: "RAG Control Room", note: "Chunk, retrieve, answer" },
  ],
  evidence: [
    { no: "03", title: "Evidence Graph", note: "Trace claims to outcomes" },
    { no: "11", title: "Readiness Scorecard", note: "Evidence and open risks" },
    { no: "14", title: "Proof Receipt", note: "Take the evidence with you" },
  ],
  risk: [
    { no: "05", title: "Incident Replay", note: "Diagnose and recover" },
    { no: "06", title: "Security Review", note: "Inspect every boundary" },
    { no: "12", title: "Failure Library", note: "What broke and why" },
    { no: "13", title: "Recruiter Brief", note: "Print the 30-second case" },
    { no: "15", title: "Skill Constellation", note: "Skills connected to proof" },
  ],
};
function ModuleGrid({ room, selected, onSelect }: { room: StudyId; selected: string; onSelect: (title: string) => void }) {
  return <div className="studio-module-grid" aria-label={`${room} modules`}>{roomModules[room].map((module) => <button key={module.no} className={selected === module.title ? "is-selected" : ""} aria-pressed={selected === module.title} onClick={() => onSelect(module.title)}><span>{module.no}</span><div><strong>{module.title}</strong><small>{module.note}</small></div><ChevronRight size={15} /></button>)}</div>;
}
function ModuleDetail({ title }: { title: string }) {
  const module = moduleDetails[title];
  if (!module) return null;
  return <article className="studio-module-detail" id="studio-module-detail"><div><span className="studio-room-kicker">MODULE OPEN / {title}</span><h3>{title}</h3><p>{module.detail}</p><span className="studio-module-state">Studio module selected · inspect the panel below</span></div></article>;
}
function StatusDot() { return <span className="studio-status-dot" aria-hidden="true" />; }

export default function StudioPage() {
  const [active, setActive] = useState<StudyId>("orient");
  const [selectedProject, setSelectedProject] = useState(projects[0].slug);
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [selectedModule, setSelectedModule] = useState("Role-Fit Lens");
  const changeRoom = (room: StudyId) => {
    setActive(room);
    setSelectedModule(roomModules[room][0].title);
  };
  const project = projects.find((item) => item.slug === selectedProject) ?? projects[0];
  const filteredProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = needle ? projects.filter((item) => `${item.title} ${item.label} ${item.role}`.toLowerCase().includes(needle)) : projects;
    return showAll ? matches : matches.slice(0, 5);
  }, [query, showAll]);
  return (
    <main className="studio-page studio-v2" id="main-content">
      <header className="studio-v2-hero">
        <div className="studio-v2-hero-copy">
          <div className="studio-overline"><StatusDot /> Engineering Studio <span>/</span> public workbench</div>
          <h1>Look closer<br /><em>at the system.</em></h1>
          <p className="studio-hero-lede">A guided way to inspect the decisions, controls, and measurable outcomes behind production GenAI work.</p>
          <div className="studio-hero-actions"><button className="studio-primary" onClick={() => changeRoom("systems")}><Sparkles size={16} /> Start with a system <ArrowUpRight size={15} /></button><a href="#studio-proof">Jump to proof <ChevronRight size={15} /></a></div>
        </div>
      </header>
      <div className="studio-v2-rule"><span>FOUR WAYS IN</span><i /><span>ALL SIGNALS ARE PUBLIC-SAFE</span></div>
      <section className="studio-v2-layout">
        <aside className="studio-study-rail" aria-label="Studio studies"><div className="studio-rail-heading"><span>STUDY INDEX</span><small>04 rooms</small></div>{studies.map(({ id, index, title, note, icon: Icon }) => <button key={id} className={active === id ? "is-active" : ""} onClick={() => changeRoom(id)}><span className="studio-study-index">{index}</span><Icon size={17} /><span className="studio-study-copy"><strong>{title}</strong><small>{note}</small></span><ChevronRight size={15} /></button>)}<div className="studio-rail-footer"><LockKeyhole size={15} /><span>Sanitized by design.<br />No client data enters this room.</span></div></aside>
        <section className="studio-v2-stage" aria-live="polite">
          <div className="studio-stage-toolbar"><span><CircleDot size={13} /> LIVE STUDY</span><span className="studio-toolbar-path">studio / {active}</span><ReddyHoverAction scope={`Engineering Studio / ${active}`} question="Give me a concise tour of this Studio room." /></div>
          {active === "orient" && <div className="studio-stage-content studio-orient-room"><div className="studio-room-intro"><span className="studio-room-kicker">01 / ORIENT</span><h2>Start with the<br /><em>shape of the work.</em></h2><p>Studio turns a portfolio into an inspectable surface. Choose a room, open a system, and follow the evidence instead of taking a headline on trust.</p></div><div className="studio-orient-grid"><article><span>01</span><Search size={18} /><h3>Ask better questions</h3><p>Move from “what did it do?” to “what boundary made it dependable?”</p></article><article><span>02</span><GitBranch size={18} /><h3>Trace the decision</h3><p>See how retrieval, orchestration, evaluation, and review fit together.</p></article><article><span>03</span><ShieldCheck size={18} /><h3>Test the control</h3><p>Every useful capability has a failure path, an owner, and a recovery plan.</p></article></div><ModuleGrid room="orient" selected={selectedModule} onSelect={setSelectedModule} /><ModuleDetail title={selectedModule} /><button className="studio-text-button" onClick={() => changeRoom("systems")}>Open the systems room <ArrowUpRight size={15} /></button></div>}
          {active === "systems" && <div className="studio-stage-content studio-systems-room"><div className="studio-room-intro"><span className="studio-room-kicker">02 / SYSTEMS</span><h2>Choose a system.<br /><em>Follow one decision.</em></h2><p>Select a public-safe case study to see the problem, architecture, trade-offs, and the failure mode that shaped the design.</p></div><ModuleGrid room="systems" selected={selectedModule} onSelect={setSelectedModule} /><ModuleDetail title={selectedModule} /><div className="studio-system-picker"><div className="studio-picker-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter systems, capabilities, or roles" aria-label="Filter systems" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={15} /></button>}</div><div className="studio-system-list">{filteredProjects.map((item) => <button key={item.slug} className={item.slug === selectedProject ? "is-selected" : ""} onClick={() => setSelectedProject(item.slug)}><span>{item.label.split(" · ")[0]}</span><strong>{item.title}</strong><ChevronRight size={15} /></button>)}</div>{filteredProjects.length === 0 && <p className="studio-empty">No matching public systems.</p>}{projects.length > 5 && !query && <button className="studio-show-more" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer systems" : "Show all systems"}</button>}</div><article className="studio-selected-system"><div><span className="studio-room-kicker">SELECTED SYSTEM</span><h3>{project.title}</h3><p>{project.summary}</p></div><div className="studio-system-stats">{project.metrics.slice(0, 3).map(([value, label]) => <span key={label}><strong>{value}</strong><small>{label}</small></span>)}</div><a href={`/projects/${project.slug}`}>Open full case study <ArrowUpRight size={15} /></a></article></div>}
          {active === "evidence" && <div className="studio-stage-content studio-evidence-room"><div className="studio-room-intro"><span className="studio-room-kicker">03 / EVIDENCE</span><h2>Claims are only<br /><em>useful when connected.</em></h2><p>These are the signals I use to keep capability, quality, and delivery in the same conversation.</p></div><ModuleGrid room="evidence" selected={selectedModule} onSelect={setSelectedModule} /><ModuleDetail title={selectedModule} /><div className="studio-evidence-board">{proof.map((item, index) => <article key={item.label}><span className="studio-evidence-number">0{index + 1}</span><small>{item.label}</small><strong>{item.value}</strong><p>{item.detail}</p><div className="studio-evidence-line"><i style={{ width: `${[86, 67, 72][index]}%` }} /></div></article>)}</div><div className="studio-evidence-note"><Check size={17} /><p>Metrics are presented as portfolio evidence and public-safe summaries, not client-confidential reporting.</p></div></div>}
          {active === "risk" && <div className="studio-stage-content studio-risk-room"><div className="studio-room-intro"><span className="studio-room-kicker">04 / RISK</span><h2>Capability needs<br /><em>a control surface.</em></h2><p>Production behavior is shaped by what the system refuses, records, scopes, and hands back to a human.</p></div><ModuleGrid room="risk" selected={selectedModule} onSelect={setSelectedModule} /><ModuleDetail title={selectedModule} /><div className="studio-risk-stack">{signals.map(([title, detail], index) => <article key={title}><span>0{index + 1}</span><div><strong>{title}</strong><p>{detail}</p></div><Check size={17} /></article>)}</div><a className="studio-text-button" href="/security">Read the security practice <ArrowUpRight size={15} /></a></div>}
        </section>
        <aside className="studio-proof-column" id="studio-proof"><div className="studio-proof-heading"><span>FIELD NOTES</span><Radar size={17} /></div><p className="studio-proof-lede">The interesting part is rarely the model. It is the system around it.</p><div className="studio-proof-list">{signals.map(([title, detail]) => <div key={title}><span /><p><strong>{title}</strong><small>{detail}</small></p></div>)}</div><div className="studio-proof-quote">“Evidence before confidence.”<small>— Studio working principle</small></div><a className="studio-proof-link" href="/notes">Read the field notes <ArrowUpRight size={15} /></a></aside>
      </section>
    </main>
  );
}
