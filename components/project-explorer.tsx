"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { projects } from "@/lib/portfolio";
import { independentApps } from "@/lib/apps";
import { AppCards } from "@/components/app-showcase";

const filters = ["ALL", "RAG", "AGENTS", "EVALUATION", "INFRASTRUCTURE", "ML", "APPS"] as const;

export function ProjectExplorer() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("ALL");
  const [selected, setSelected] = useState<string[]>([]);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const filtered = useMemo(() => { const value = query.trim().toLowerCase(); return projects.filter((project) => { if (filter === "APPS") return false; const matchesQuery = !value || [project.title, project.label, project.outcome, project.summary, ...project.stack, ...project.metrics.flat()].join(" ").toLowerCase().includes(value); const matchesFilter = filter === "ALL" || project.label.toUpperCase().includes(filter) || project.stack.some((item) => item.toUpperCase().includes(filter)); return matchesQuery && matchesFilter; }); }, [filter, query]);
  const appsMatch = (filter === "ALL" || filter === "APPS") && (!query.trim() || independentApps.some(app => [app.name, app.kind, app.summary, ...app.stack, ...app.platforms].join(" ").toLowerCase().includes(query.trim().toLowerCase())));
  const compare = projects.filter((project) => selected.includes(project.slug));
  useEffect(() => { try { window.localStorage.setItem("project-compare-selection", JSON.stringify(selected)); } catch { /* optional page context */ } }, [selected]);
  const toggle = (slug: string) => { setComparisonOpen(false); setSelected((items) => items.includes(slug) ? items.filter((item) => item !== slug) : items.length < 2 ? [...items, slug] : items); };
  const clearComparison = () => { setSelected([]); setComparisonOpen(false); };

  return <>
    {!comparisonOpen && <>
      <div className="project-explorer-tools" role="search"><label><span className="sr-only">Search case studies</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects, skills, metrics…" /></label></div>
      <nav className="project-filter-row" aria-label="Filter case studies">{filters.map((item) => <button key={item} type="button" className={filter === item ? "is-active" : ""} onClick={() => setFilter(item)}>{item}</button>)}</nav>
      {selected.length > 0 && <div className="project-compare-tray" role="status" aria-live="polite"><span>{selected.length} {selected.length === 1 ? "SYSTEM" : "SYSTEMS"} SELECTED</span><div><button type="button" onClick={() => setComparisonOpen(true)} disabled={selected.length !== 2}>Compare telemetry <ArrowRight size={14} /></button><button type="button" onClick={clearComparison}>Clear</button></div></div>}
    </>}
    {comparisonOpen && compare.length === 2 ? <section className="project-compare-stage" aria-label="Project comparison">
      <button type="button" className="project-compare-exit" onClick={() => setComparisonOpen(false)} aria-label="Exit comparison"><X size={18} /></button>
      <div className="project-compare-matrix"><div className="project-matrix-header"><span>TELEMETRY</span>{compare.map((project) => <div key={project.slug}><small>{project.label}</small><strong>{project.title}</strong></div>)}</div>{["Architecture", "Outcome", "LLM routing", "Cost / 1k tokens"].map((label, index) => <div className="project-matrix-row" key={label}><strong>{label}</strong>{compare.map((project, projectIndex) => <span className={projectIndex === 0 && index === 1 ? "is-winner" : ""} key={project.slug}>{index === 0 ? project.stack.slice(0, 3).join(" · ") : index === 1 ? project.metrics[0][0] + " " + project.metrics[0][1] : index === 2 ? project.decisions[0] : project.metrics[1][0] + " " + project.metrics[1][1]}</span>)}</div>)}</div>
    </section> : <section className="shell project-index-list" aria-label="Project case studies">{filtered.map((project) => { const index = projects.indexOf(project); const isSelected = selected.includes(project.slug); return <article key={project.slug} className={`project-index-card project-index-card-${index % 4} ${isSelected ? "is-selected" : ""}`}><div className="project-index-card-top"><span className="project-index-number">{String(index + 1).padStart(2, "0")}</span><button type="button" className="project-compare-toggle" onClick={() => toggle(project.slug)} aria-label={`${isSelected ? "Remove" : "Add"} ${project.title} ${isSelected ? "from" : "to"} comparison`} aria-pressed={isSelected}>{isSelected ? "×" : "+"}</button></div><a data-track="case_study_open" data-track-label={project.title} className="project-index-title" href={`/projects/${project.slug}`}>{project.title}</a><div className="project-index-meta"><span>{project.label}</span><time>{project.metrics[0][0]}</time></div></article>; })}{!filtered.length && !appsMatch && <p className="project-empty">No case studies match “{query}”.</p>}</section>}
    {!comparisonOpen && appsMatch && <section className="project-apps-block shell"><div className="project-apps-heading"><div><p className="app-eyebrow">INDEPENDENT APPS</p><h2>Engineering you can use.</h2></div><a href="/apps">Explore apps <ArrowRight size={15} /></a></div><AppCards query={query} /></section>}
    {!comparisonOpen && selected.length === 2 && <p className="project-compare-ready">Two systems are ready to compare <ArrowRight size={14} /></p>}
  </>;
}
