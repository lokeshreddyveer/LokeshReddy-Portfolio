import { experience, projects } from "@/lib/portfolio";

export type Detail = { company: string; projects: string[]; tools: string[]; flow?: string[] };

/** How a piece of work runs, step by step, with a light travelling down it. */
function Flow({ steps }: { steps: readonly string[] }) {
  return (
    <ol className="detail-flow">
      {steps.map((step, i) => <li key={step} style={{ "--i": i } as React.CSSProperties}>{step}</li>)}
    </ol>
  );
}

export function JobDetail({ detail }: { detail: Detail }) {
  const job = experience.find((item) => item.company === detail.company)!;
  const [featured, ...others] = detail.projects.map((slug) => projects.find((project) => project.slug === slug)!);
  return (
    <>
      <aside className="detail-side">
        <span className="detail-logo">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={job.logo} alt="" /></span>
        <h3>{job.role}</h3>
        <p className="chapter-meta">{job.company} · {job.location} · {job.dates}</p>
        <p className="detail-lesson">{job.transition}</p>
        <ul className="detail-tools" aria-label="Tools">{detail.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
      </aside>
      <div className="detail-board">
        <section className="detail-built">
          <h4>What I built</h4>
          <p>{job.detail}</p>
          <ul>{job.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
        </section>
        <section className="detail-stop">
          <h4>{featured ? "A project from this work" : "How a campaign moves"}</h4>
          <a className="detail-project" href={featured ? `/projects/${featured.slug}` : "/experience"}>
            <strong>{featured ? featured.title : "Agents for paid media"} →</strong>
            {featured && <span>{featured.outcome}</span>}
          </a>
          <Flow steps={featured ? featured.flow : (detail.flow ?? [])} />
          {others.length > 0 && <p className="detail-more">{others.map((project) => <a key={project.slug} href={`/projects/${project.slug}`}>{project.title}</a>)}</p>}
        </section>
      </div>
    </>
  );
}
