import { NextStep } from "@/components/next-step";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, Check, ShieldCheck, TriangleAlert } from "lucide-react";
import { projects } from "@/lib/portfolio";
import { pageMetadata } from "@/lib/seo";
import { ReddyHoverAction } from "@/components/portfolio-ask";

// search results cut descriptions off near 160 characters
const snippet = (text: string) => (text.length <= 158 ? text : `${text.slice(0, text.lastIndexOf(" ", 155))}…`);

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  const metadata = pageMetadata(`/projects/${slug}`, `${project.title} | Lokesh Reddy V`, snippet(project.summary));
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
        <a href="/projects" className="project-back">← All projects</a>
        <div className="project-detail-title-row">
          <div>
            <p className="project-detail-label">{project.label}</p>
            <h1>{project.title}</h1>
          </div>
        </div>
        <ul className="scoreboard" aria-label="Measured outcomes">
          {project.metrics.map(([value, label]) => <li key={label}><strong>{value}</strong><span>{label}</span></li>)}
        </ul>
      </header>

      <section className="shell project-detail-layout">
        <div className="project-detail-main route">
          <p className="project-detail-summary">{project.summary}</p>

          <section className="project-section">
            <h2>The problem</h2>
            <p>{project.problem}</p>
            <ReddyHoverAction scope={`the problem behind ${project.title}`} question={`Explain the problem and outcome in the ${project.title} case study, including the strongest evidence and what to read next.`} />
          </section>

          <section className="project-section">
            <h2>The result</h2>
            <p>{project.outcome}</p>
            <ReddyHoverAction scope={`the outcome of ${project.title}`} question={`Explain the outcome and measurable evidence in the ${project.title} case study.`} />
          </section>

          <section className="project-section project-architecture">
            <div className="project-section-heading">
              <div>
                <h2>How it works</h2>
              </div>
              <ReddyHoverAction scope={`the ${project.title} architecture`} />
            </div>
            <ol className="flow">{project.flow.map((step) => <li key={step}>{step}</li>)}</ol>
          </section>

          <section className="project-section project-decisions">
            <h2>Key decisions</h2>
            {project.decisions.map((decision) => (
              <div key={decision}><Check aria-hidden="true" /><span>{decision}</span></div>
            ))}
            <ReddyHoverAction scope={`trade-offs in ${project.title}`} />
          </section>

          <section className="project-section project-failure">
            <TriangleAlert aria-hidden="true" />
            <h2>What went wrong</h2>
            <p>{project.failure}</p>
            <ReddyHoverAction scope={`failure handling in ${project.title}`} />
          </section>
        </div>

        <aside className="project-detail-aside">
          <div className="project-fact"><p>My role</p><strong>{project.role}</strong></div>
          <div className="project-fact"><p>Scope</p><strong>{project.scope}</strong></div>
          <div className="project-boundary">
            <ShieldCheck aria-hidden="true" />
            <p>This describes the approach, not an employer’s system. It includes no client names, internal prompts or real data.</p>
            <a href="/how-i-build#attack" className="project-inline-link">See how inputs are checked <ArrowRight aria-hidden="true" /></a>
          </div>
        </aside>
      </section>

      <NextStep />

      <nav className="shell project-detail-nav" aria-label="Project navigation">
        {previous ? <a href={`/projects/${previous.slug}`}>{previous.title}</a> : <span aria-hidden="true" />}
        {next ? <a href={`/projects/${next.slug}`}>{next.title}</a> : <span aria-hidden="true" />}
      </nav>
    </main>
  );
}
