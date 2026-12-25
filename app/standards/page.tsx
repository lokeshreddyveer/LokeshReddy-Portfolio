import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { PageHeading } from "@/components/page-heading";

const standards = [
  ["Evidence before confidence", "Every generated claim should be traceable to approved evidence, with explicit uncertainty when support is missing or conflicting."],
  ["Deterministic controls at risk boundaries", "Authorization, PII handling, schemas, policy checks, and approval gates belong in code—not in model instructions alone."],
  ["Evaluation before release", "Retrieval, faithfulness, safety, latency, cost, and regression slices are measured independently before promotion."],
  ["Bounded autonomy", "Workflows expose state, permissions, retries, idempotency, and recovery paths before they earn broader tool access."],
  ["Privacy-safe observability", "Traces capture decisions and provenance while redacting prompts, sensitive payloads, and unnecessary personal data."],
  ["Public-safe communication", "Case studies distinguish verified outcomes from synthetic demonstrations and never disclose confidential implementation details."],
] as const;

export default function StandardsPage() {
  return <main className="standards-page"><PageHeading eyebrow="ENGINEERING / STANDARDS" title="The controls around the model matter more than the model alone." intro="A practical standard for building GenAI systems that can be evaluated, explained, secured, and operated responsibly." /><section className="shell standards-grid">{standards.map(([title, text], index) => <article key={title}><span>{String(index + 1).padStart(2, "0")}</span><Check size={16}/><h2>{title}</h2><p>{text}</p></article>)}</section><section className="shell standards-boundary"><ShieldCheck/><div><p className="kicker">OPERATING BOUNDARY</p><h2>Make the evidence boundary visible.</h2><p>For every system, I want to answer five questions: what data was allowed, what path ran, which controls fired, what evidence supported the result, and how the team recovers when the answer is wrong.</p><div className="standards-links"><a href="/architecture">Explore the reference architecture <ArrowRight size={15}/></a><a href="/security">Inspect the security controls <ArrowRight size={15}/></a><a href="/notes">Read the field notes <ArrowRight size={15}/></a></div></div></section></main>;
}
