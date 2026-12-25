import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, Check, ShieldCheck, TriangleAlert } from "lucide-react";
import { projects } from "@/lib/portfolio";
import { pageMetadata } from "@/lib/seo";
import { ReddyHoverAction } from "@/components/portfolio-ask";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  const metadata = pageMetadata(`/projects/${slug}`, `${project.title} | Lokesh Reddy V`, project.summary);
  const image = `https://lokeshreddy.dev/og/projects/${slug}`;
  return {
    ...metadata,
    keywords: [project.title, ...project.stack, "Generative AI", "production AI architecture"],
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      images: [{ url: image, width: 1200, height: 630, alt: project.title }],
    },
    twitter: { ...metadata.twitter, images: [image] },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = projects.findIndex((project) => project.slug === slug);
  const project = projects[index];

  if (!project) notFound();

  const previous = projects[index - 1];
  const next = projects[index + 1];
  const category = project.label.split(" · ")[0];

  return (
    <main className="project-detail-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Projects", item: "https://lokeshreddy.dev/projects" },
          { "@type": "ListItem", position: 2, name: project.title, item: `https://lokeshreddy.dev/projects/${project.slug}` },
        ],
      }) }} />
      <header className="shell project-detail-head">
        <a href="/projects" className="project-back">← Projects</a>
        <div className="project-detail-title-row">
          <div>
            <p className="project-detail-label">{project.label}</p>
            <h1>{project.title}</h1>
          </div>
          <div className="project-detail-meta" aria-label="Project metadata">
            <span>2026</span>
            <span>{category}</span>
          </div>
        </div>
      </header>

      <section className="shell project-detail-layout">
        <div className="project-detail-main">
          <p className="project-detail-summary">{project.summary}</p>

          <section className="project-section">
            <p className="project-detail-kicker">THE PROBLEM</p>
            <h2>Why this system existed</h2>
            <p>{project.problem}</p>
            <ReddyHoverAction scope={`the problem behind ${project.title}`} question={`Explain the problem and outcome in the ${project.title} case study, including the strongest evidence and what to read next.`} />
          </section>

          <section className="project-section">
            <p className="project-detail-kicker">OUTCOME</p>
            <h2>What changed</h2>
            <p>{project.outcome}</p>
            <ReddyHoverAction scope={`the outcome of ${project.title}`} question={`Explain the outcome and measurable evidence in the ${project.title} case study.`} />
          </section>

          <section className="project-section project-architecture">
            <div className="project-section-heading">
              <div>
                <p className="project-detail-kicker">REFERENCE ARCHITECTURE</p>
                <h2>Controls around the model</h2>
              </div>
              <ReddyHoverAction scope={`the ${project.title} architecture`} />
            </div>
            <div className="project-flow">
              {["Classify", "Route", "Retrieve", "Rerank", "Generate", "Validate", "Observe"].map((stage, stageIndex) => (
                <div key={stage}>
                  <span>{String(stageIndex + 1).padStart(2, "0")}</span>
                  <strong>{stage}</strong>
                  {stageIndex < 6 && <ArrowRight aria-hidden="true" />}
                </div>
              ))}
            </div>
          </section>

          <section className="project-section project-decisions">
            <p className="project-detail-kicker">DECISIONS</p>
            <h2>Trade-offs considered</h2>
            {project.decisions.map((decision) => (
              <div key={decision}><Check aria-hidden="true" /><span>{decision}</span></div>
            ))}
            <ReddyHoverAction scope={`trade-offs in ${project.title}`} />
          </section>

          <section className="project-section project-failure">
            <TriangleAlert aria-hidden="true" />
            <p className="project-detail-kicker">FAILURE CASE</p>
            <h2>What did not work</h2>
            <p>{project.failure}</p>
            <ReddyHoverAction scope={`failure handling in ${project.title}`} />
          </section>
        </div>

        <aside className="project-detail-aside">
          <div className="project-fact"><p>MY ROLE</p><strong>{project.role}</strong></div>
          <div className="project-fact"><p>SCOPE</p><strong>{project.scope}</strong></div>
          <div className="project-fact"><p>EVIDENCE</p><strong>{project.evidence}</strong></div>
          <div className="project-metrics">
            <p>MEASURED OUTCOMES</p>
            {project.metrics.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
          </div>
          <div className="project-boundary">
            <ShieldCheck aria-hidden="true" />
            <p>This case study exposes patterns, not employer architecture. It uses synthetic data, no client identifiers, no internal prompts, no proprietary datasets, and no production endpoints.</p>
            <a href="/security" className="project-inline-link">Inspect security controls <ArrowRight aria-hidden="true" /></a>
          </div>
        </aside>
      </section>

      <nav className="shell project-detail-nav" aria-label="Project navigation">
        {previous ? <a href={`/projects/${previous.slug}`}>{previous.title}</a> : <span aria-hidden="true" />}
        {next ? <a href={`/projects/${next.slug}`}>{next.title}</a> : <span aria-hidden="true" />}
      </nav>
    </main>
  );
}
