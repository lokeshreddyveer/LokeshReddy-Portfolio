import { PageHeading } from "@/components/page-heading";
import NotesIndex from "@/components/notes-index";

export default function NotesPage() {
  return <main>
    <PageHeading showClock eyebrow="FIELD NOTES / ENGINEERING WRITING" title="Notes from building dependable AI systems." intro="Field notes on retrieval, bounded agents, evaluation, security, and the production craft behind reliable AI." />
    <section className="shell topic-clusters" aria-labelledby="topic-clusters-title"><div className="section-heading"><div><p className="kicker">READING PATHS</p><h2 id="topic-clusters-title">Start with a subject.</h2></div></div><div className="topic-cluster-grid"><a href="/notes/evaluating-faithfulness-in-rag"><strong>RAG reliability &amp; evaluation</strong><span>Faithfulness, release gates, and evidence quality <b>→</b></span></a><a href="/notes/bounded-agents-over-open-loops"><strong>Agent control &amp; security</strong><span>Bounded workflows, tool permissions, and trust boundaries <b>→</b></span></a><a href="/notes/release-gates-for-llm-systems"><strong>Production operations</strong><span>Observability, regression control, and recovery <b>→</b></span></a></div></section>
    <NotesIndex />
  </main>;
}
