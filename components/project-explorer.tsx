"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { projects } from "@/lib/portfolio";

const filters = ["ALL", "RAG", "AGENTS", "EVALUATION", "INFRASTRUCTURE", "ML"] as const;

export function ProjectExplorer() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("ALL");
  const [selected, setSelected] = useState<string[]>([]);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const filtered = useMemo(() => { const value = query.trim().toLowerCase(); return projects.filter((project) => { const matchesQuery = !value || [project.title, project.label, project.outcome, project.summary, ...project.stack, ...project.metrics.flat()].join(" ").toLowerCase().includes(value); const matchesFilter = filter === "ALL" || project.label.toUpperCase().includes(filter) || project.stack.some((item) => item.toUpperCase().includes(filter)); return matchesQuery && matchesFilter; }); }, [filter, query]);
  const compare = projects.filter((project) => selected.includes(project.slug));
  useEffect(() => { try { window.localStorage.setItem("project-compare-selection", JSON.stringify(selected)); } catch { /* optional page context */ } }, [selected]);
  const toggle = (slug: string) => { setComparisonOpen(false); setSelected((items) => items.includes(slug) ? items.filter((item) => item !== slug) : items.length < 2 ? [...items, slug] : items); };
  const clearComparison = () => { setSelected([]); setComparisonOpen(false); };

  return <>
    {!comparisonOpen && <>
      <div className="project-explorer-tools" role="search"><label><span className="sr-only">Search case studies</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by project, skill or result" /></label></div>
      <nav className="project-filter-row" aria-label="Filter case studies">{filters.map((item) => <button key={item} type="button" className={filter === item ? "is-active" : ""} onClick={() => setFilter(item)}>{item === "ALL" ? "All" : item === "AGENTS" ? "Agents" : item === "EVALUATION" ? "Testing" : item === "INFRASTRUCTURE" ? "Infrastructure" : item}</button>)}</nav>
      {selected.length > 0 && <div className="project-compare-tray" role="status" aria-live="polite"><span>{selected.length} of 2 selected</span><div><button type="button" onClick={() => setComparisonOpen(true)} disabled={selected.length !== 2}>Compare <ArrowRight size={14} /></button><button type="button" onClick={clearComparison}>Clear</button></div></div>}
    </>}
    {comparisonOpen && compare.length === 2 ? <section className="project-compare-stage" aria-label="Project comparison">
      <button type="button" className="project-compare-exit" onClick={() => setComparisonOpen(false)} aria-label="Exit comparison"><X size={18} /></button>
      <div className="project-compare-matrix"><div className="project-matrix-header"><span>Compare</span>{compare.map((project) => <div key={project.slug}><small>{project.label}</small><strong>{project.title}</strong></div>)}</div>{["Tools", "Main result", "Key decision", "Also measured"].map((label, index) => <div className="project-matrix-row" key={label}><strong>{label}</strong>{compare.map((project) => <span key={project.slug}>{index === 0 ? project.stack.slice(0, 3).join(" · ") : index === 1 ? project.metrics[0][0] + " " + project.metrics[0][1] : index === 2 ? project.decisions[0] : project.metrics[1][0] + " " + project.metrics[1][1]}</span>)}</div>)}</div>
    </section> : <section className="shell project-index-list" aria-label="Project case studies">{filtered.map((project) => { const index = projects.indexOf(project); const isSelected = selected.includes(project.slug); return <article key={project.slug} className={`project-index-card project-index-card-${index % 4} ${isSelected ? "is-selected" : ""}`}><div className="project-index-card-top"><span className="project-index-number">{String(index + 1).padStart(2, "0")}</span><button type="button" className="project-compare-toggle" onClick={() => toggle(project.slug)} aria-label={`${isSelected ? "Remove" : "Add"} ${project.title} ${isSelected ? "from" : "to"} comparison`} aria-pressed={isSelected}>{isSelected ? "✓ Added" : "+ Compare"}</button></div><p className="project-score"><strong>{project.metrics[0][0]}</strong><span>{project.metrics[0][1]}</span></p><a data-track="case_study_open" data-track-label={project.title} className="project-index-title" href={`/projects/${project.slug}`}>{project.title}</a><p className="project-outcome">{project.outcome}</p><div className="project-index-meta"><span>{project.label}</span></div></article>; })}{!filtered.length && <p className="project-empty">No projects match “{query}”.</p>}</section>}
    {!comparisonOpen && selected.length === 2 && <p className="project-compare-ready">Ready to compare <ArrowRight size={14} /></p>}
  </>;
}
