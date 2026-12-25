import type { Metadata } from "next";
import { ArrowUpRight, BookOpen, CheckCircle2, Code2, ShieldCheck } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import "../resources.css";
import "../linkedin.css";

export const metadata: Metadata = pageMetadata(
  "/resources",
  "AI Engineering Resources | Lokesh Reddy V",
  "Practical resources for building reliable RAG systems, bounded AI agents, LLM security controls, evaluation pipelines, and production GenAI applications.",
);

const resourceGroups = [
  {
    label: "RAG / RETRIEVAL",
    title: "Build evidence before answers.",
    icon: BookOpen,
    items: [
      ["Retrieval quality evaluation", "Measure Recall@k, precision, ranking, chunk failures, and drift.", "/notes/evaluating-retrieval-quality-in-rag"],
      ["Faithfulness in RAG", "Separate retrieval defects, generator overreach, and citation quality.", "/notes/evaluating-faithfulness-in-rag"],
      ["Retrieved text is evidence—not authority", "Treat retrieved content as untrusted input inside a controlled architecture.", "/notes/retrieval-is-a-security-boundary"],
    ],
  },
  {
    label: "AGENTS / CONTROL",
    title: "Bound autonomy with evidence.",
    icon: Code2,
    items: [
      ["Bounded workflows over open loops", "Choose explicit state, scoped tools, approval gates, and recovery paths.", "/notes/bounded-agents-over-open-loops"],
      ["Production agents beyond the model", "Design planning, state, memory, execution, observability, and failure handling.", "/notes/everything-around-the-model-production-ai-agents"],
      ["Cascade failure containment", "Detect how malformed tool state propagates across multi-agent pipelines.", "/notes/cascade-failures-multi-agent-llm-systems"],
    ],
  },
  {
    label: "SECURITY / RELEASE",
    title: "Ship with a proof package.",
    icon: ShieldCheck,
    items: [
      ["Prompt injection architecture", "Model mixed-trust context, indirect injection, privilege separation, and residual risk.", "/notes/prompt-injection-architecture-vulnerability"],
      ["LLM release gates", "Carry quality, security, latency, and rollback evidence into deployment.", "/notes/release-gates-for-llm-systems"],
      ["Security controls", "Inspect the public-safe trust boundaries and validation patterns used across the portfolio.", "/security"],
    ],
  },
] as const;

const linkedInPosts = [
  {
    embed: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7508798428844306432?collapsed=1",
    url: "https://www.linkedin.com/feed/update/urn:li:ugcPost:7508798428844306432/",
    title: "LinkedIn post by Lokesh Reddy V",
  },
] as const;

export default function ResourcesPage() {
  return <main className="resources-page">
    <header className="resources-hero shell">
      <p className="kicker">FIELD GUIDE / AI ENGINEERING</p>
      <h1>Practical resources for dependable GenAI systems.</h1>
      <p className="resources-intro">A curated starting point for engineers working on retrieval, agents, evaluation, security, and the operational controls that make AI useful after the demo.</p>
      <div className="resources-hero-actions"><a href="/notes">Read the field notes <ArrowUpRight size={16} /></a><a href="/architecture">Open the architecture explorer <ArrowUpRight size={16} /></a><a href="https://www.linkedin.com/in/lokeshreddy-v/" target="_blank" rel="noreferrer">Follow the LinkedIn feed <ArrowUpRight size={16} /></a></div>
    </header>
    <section className="resources-grid shell" aria-label="AI engineering resource categories">
      {resourceGroups.map(({ label, title, icon: Icon, items }) => <section className="resource-group" key={label}>
        <div className="resource-group-heading"><Icon size={18} /><p>{label}</p><h2>{title}</h2></div>
        <div className="resource-list">{items.map(([name, description, href]) => <a href={href} key={name}><div><strong>{name}</strong><span>{description}</span></div><ArrowUpRight size={17} /></a>)}</div>
      </section>)}
    </section>
    <section className="linkedin-dispatches shell" aria-labelledby="linkedin-dispatches-title">
      <div className="linkedin-dispatches-heading">
        <div><p className="kicker">LINKEDIN / PUBLIC DISPATCHES</p><h2 id="linkedin-dispatches-title">Ideas in the open.</h2></div>
        <a href="https://www.linkedin.com/in/lokeshreddy-v/" target="_blank" rel="noreferrer">View profile <ArrowUpRight size={16} /></a>
      </div>
      <div className="linkedin-dispatches-grid">
        {linkedInPosts.map((post) => <article className="linkedin-post-embed" key={post.embed}>
          <iframe src={post.embed} height="550" width="504" frameBorder="0" allowFullScreen loading="lazy" title={post.title} />
          <a className="linkedin-post-fallback" href={post.url} target="_blank" rel="noreferrer">Open this post on LinkedIn <ArrowUpRight size={15} /></a>
        </article>)}
      </div>
    </section>
    <section className="resources-proof shell"><CheckCircle2 size={18} /><p><strong>Public-safe by design.</strong> The examples focus on reusable engineering patterns and synthetic demonstrations; they do not expose client data, internal prompts, or proprietary implementation details.</p></section>
  </main>;
}
