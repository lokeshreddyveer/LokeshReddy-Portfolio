"use client";

import { useEffect, useRef, useState } from "react";

type Claim = {
  text: string;
  state: "pass" | "warn" | "fail";
  label: string;
};

const examples = [
  {
    label: "Financial services",
    text: "A policy assistant answered 94% of 500 test questions correctly, yet claim-level review found 31 unsupported qualifiers. The top-line accuracy hid a 6.2% faithfulness defect rate.",
  },
  {
    label: "Healthcare",
    text: "A benefits assistant treated a three-clause eligibility sentence as one claim. After decomposition into age, network, and prior-authorization claims, support fell from 0.96 to 0.81 because the third clause was absent.",
  },
  {
    label: "Payments",
    text: "A 1,200-case suite scored 0.91 on direct lookups but 0.63 on multi-hop questions spanning region, payment method, and capture timing. Production-weighted slicing changed the release decision.",
  },
  {
    label: "Insurance operations",
    text: "The team first rewrote the system prompt after 78 unfaithful answers. The diagnostic found 49 retrieval misses, 21 generator overreaches, and 8 judge errors. Reranking and chunk repair—not prompt wording—removed 38 failures.",
  },
  {
    label: "Enterprise support",
    text: "A six-claim SSO answer looked fully grounded at paragraph level. Atomic review marked four supported, one absent, and one partially wrong: 0.67 support instead of the reviewer’s initial 0.92 impression.",
  },
  {
    label: "Legal research",
    text: "Across 300 cited sentences, 276 linked to real documents but only 247 citations entailed the adjacent claim. Citation existence was 92%; citation correctness was 82.3%.",
  },
  {
    label: "Pharmaceutical documentation",
    text: "A 240-case adversarial slice added negation, stale labels, conflicting passages, and injected instructions. Faithfulness dropped from 0.93 to 0.74, exposing failures the clean benchmark never exercised.",
  },
  {
    label: "Financial reporting",
    text: "A judge scored 0.88 overall but only 0.76 on equivalent numeric forms such as “$1.2B” versus “1,200,000,000.” Normalization lifted the numeric slice to 0.84 without changing the generator.",
  },
  {
    label: "Clinical knowledge systems",
    text: "A candidate model reached 0.90 mean faithfulness but scored 0.82 on drug-interaction claims against a 0.88 hard gate. The deployment was blocked despite a three-point aggregate improvement.",
  },
  {
    label: "Retail banking",
    text: "Faithfulness declined from 0.89 to 0.77 over twelve weeks while the model stayed fixed. New FAQ-style documents changed retrieval behavior; document-format canaries detected the drift after the slice was added.",
  },
  {
    label: "SaaS support",
    text: "A team could reproduce 96% of sampled failures only after logging corpus snapshot, chunk IDs, prompt version, judge version, and redacted claim spans. Before that trace contract, fewer than half were replayable.",
  },
] as const;

const claims: Claim[] = [
  { text: "Okta SSO is supported.", state: "pass", label: "✓ Supported" },
  { text: "Microsoft Entra ID is supported.", state: "pass", label: "✓ Supported" },
  { text: "Google Workspace SSO is supported.", state: "fail", label: "✕ Not in context" },
  { text: "Setup takes approximately 15 minutes.", state: "pass", label: "✓ Supported" },
  { text: "Administrative access is required on both sides.", state: "pass", label: "✓ Supported" },
  { text: "SSO is available on Business and Enterprise plans.", state: "warn", label: "∼ Partially wrong" },
  { text: "The configuration is automatically rolled back on failure.", state: "fail", label: "✕ Not in context" },
];

const gates = [
  ["Critical-claim support", "hard", 98, "0.98", "#50C878"],
  ["Overall claim support", "hard", 92, "0.92", "#50C878"],
  ["Citation correctness", "hard", 90, "0.90", "#50C878"],
  ["Retrieval coverage", "soft", 86, "0.86", "#E8B840"],
  ["Abstention quality", "soft", 82, "0.82", "#E8B840"],
] as const;

const checklist = [
  ["Evidence contract", "The allowed corpus, freshness rule, access boundary, conflict behavior, and refusal rule are written down."],
  ["Atomic claims", "Answers are decomposed into independently testable propositions before support is scored."],
  ["Failure ownership", "Retrieval misses, generator overreach, citation errors, and judge errors are reported separately."],
  ["Judge calibration", "Automated verdicts are checked against a human-reviewed set, with disagreement visible by slice."],
  ["Difficult evidence", "The suite covers negation, tables, stale and conflicting sources, multi-hop questions, and absent answers."],
  ["Release gates", "Critical failures can block promotion even when the average metric improves."],
  ["Reproducible traces", "Each result carries model, prompt, corpus, retrieval, judge, and redacted evidence identifiers."],
] as const;

function PipelineDiagram() {
  return (
    <div className="note-faith-diagram">
      <div className="note-faith-diagram-label">Pipeline and failure zones</div>
      <svg viewBox="0 0 700 220" role="img" aria-label="RAG pipeline from query through audit">
        <defs>
          <marker id="faith-pipe-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0 0L8 4L0 8Z" fill="#525250" />
          </marker>
        </defs>
        <rect x="105" y="22" width="320" height="92" rx="10" fill="rgba(210,118,88,0.08)" stroke="rgba(210,118,88,0.22)" strokeDasharray="6 4" />
        <rect x="438" y="22" width="152" height="92" rx="10" fill="rgba(210,118,88,0.08)" stroke="rgba(210,118,88,0.22)" strokeDasharray="6 4" />
        <text x="265" y="16" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize="10" letterSpacing="1.2" fill="#D27658">EVIDENCE ZONE</text>
        <text x="514" y="16" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize="10" letterSpacing="1.2" fill="#D27658">GENERATION</text>
        {[
          [8, "Query"], [112, "Retrieve"], [220, "Rerank"], [328, "Context"], [444, "Generate"], [598, "Audit"],
        ].map(([x, label], i) => (
          <g key={String(label)}>
            <rect x={Number(x)} y="45" width={i === 4 ? 132 : 92} height="48" rx="7" fill="#121518" stroke="#262B30" />
            <text x={Number(x) + (i === 4 ? 66 : 46)} y="74" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="12" fontWeight="500" fill="#EDE8DC">{label}</text>
            {i < 5 && <line x1={Number(x) + (i === 4 ? 132 : 92)} y1="69" x2={i === 4 ? 594 : Number(x) + 104} y2="69" stroke="#525250" strokeWidth="1.5" markerEnd="url(#faith-pipe-arr)" />}
          </g>
        ))}
        <line x1="165" y1="94" x2="165" y2="139" stroke="#D27658" strokeDasharray="4 3" />
        <circle cx="165" cy="141" r="3" fill="#D27658" />
        <text x="165" y="160" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize="10" fill="#D27658">RETRIEVAL MISS</text>
        <text x="165" y="178" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="10" fill="#8A929B">repair query, chunks, filters</text>
        <line x1="510" y1="94" x2="510" y2="139" stroke="#D27658" strokeDasharray="4 3" />
        <circle cx="510" cy="141" r="3" fill="#D27658" />
        <text x="510" y="160" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize="10" fill="#D27658">GENERATOR OVERREACH</text>
        <text x="510" y="178" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="10" fill="#8A929B">repair answer contract, model</text>
        <text x="350" y="210" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="10" fill="#525250">Score the answer against the exact context assembled at generation time.</text>
      </svg>
    </div>
  );
}

function DiagnosticDiagram() {
  return (
    <div className="note-faith-diagram">
      <div className="note-faith-diagram-label">Root-cause decision flow</div>
      <svg viewBox="0 0 700 285" role="img" aria-label="Decision flow separating retrieval and generation failures">
        <defs>
          <marker id="faith-diag-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0 0L8 4L0 8Z" fill="#525250" />
          </marker>
        </defs>
        <rect x="245" y="8" width="210" height="42" rx="7" fill="#121518" stroke="#262B30" />
        <text x="350" y="34" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="12" fontWeight="500" fill="#EDE8DC">Unsupported claim detected</text>
        <line x1="350" y1="50" x2="350" y2="75" stroke="#525250" strokeWidth="1.5" markerEnd="url(#faith-diag-arr)" />
        <polygon points="350,80 495,130 350,180 205,130" fill="#121518" stroke="#D27658" strokeWidth="1.2" />
        <text x="350" y="125" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="12" fontWeight="500" fill="#EDE8DC">Is supporting evidence in</text>
        <text x="350" y="142" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="12" fontWeight="500" fill="#EDE8DC">the assembled context?</text>
        <line x1="205" y1="130" x2="115" y2="205" stroke="#525250" strokeWidth="1.5" markerEnd="url(#faith-diag-arr)" />
        <line x1="495" y1="130" x2="585" y2="205" stroke="#525250" strokeWidth="1.5" markerEnd="url(#faith-diag-arr)" />
        <text x="168" y="162" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize="10" fontWeight="600" fill="#50C878">YES</text>
        <text x="532" y="162" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize="10" fontWeight="600" fill="#E86050">NO</text>
        <rect x="25" y="210" width="210" height="58" rx="8" fill="rgba(80,200,120,0.07)" stroke="rgba(80,200,120,0.3)" />
        <text x="130" y="233" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="12" fontWeight="600" fill="#50C878">GENERATION FAILURE</text>
        <text x="130" y="252" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="10" fill="#8A929B">Fix: prompt · model · validator</text>
        <rect x="465" y="210" width="210" height="58" rx="8" fill="rgba(210,118,88,0.08)" stroke="rgba(210,118,88,0.3)" />
        <text x="570" y="233" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="12" fontWeight="600" fill="#D27658">RETRIEVAL FAILURE</text>
        <text x="570" y="252" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="10" fill="#8A929B">Fix: rewrite · chunks · reranker</text>
      </svg>
    </div>
  );
}

function TriadDiagram() {
  const items = [
    ["RELEVANCE", "Query → Answer", "Does it answer the question?"],
    ["CORRECTNESS", "Answer → World", "Is it externally true?"],
    ["FAITHFULNESS", "Context → Answer", "Is every claim supported?"],
  ];
  return (
    <div className="note-faith-diagram">
      <div className="note-faith-diagram-label">Three metrics, three comparison surfaces</div>
      <svg viewBox="0 0 700 175" role="img" aria-label="Comparison of relevance correctness and faithfulness">
        {items.map(([name, edge, question], index) => {
          const x = 10 + index * 230;
          const focus = index === 2;
          return (
            <g key={name}>
              <rect x={x} y="16" width="210" height="138" rx="9" fill={focus ? "rgba(210,118,88,0.08)" : "#121518"} stroke={focus ? "rgba(210,118,88,0.45)" : "#262B30"} strokeWidth={focus ? 1.5 : 1} />
              <text x={x + 105} y="48" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize="11" fontWeight="600" letterSpacing="1" fill={focus ? "#D27658" : "#EDE8DC"}>{name}</text>
              <text x={x + 105} y="78" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="11" fill="#8A929B">{question}</text>
              <rect x={x + 38} y="105" width="134" height="25" rx="13" fill={focus ? "rgba(210,118,88,0.16)" : "#0B0D0F"} stroke="#262B30" />
              <text x={x + 105} y="122" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize="9" fill={focus ? "#D27658" : "#525250"}>{edge}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ClaimAudit() {
  const [visible, setVisible] = useState(0);
  const running = visible > 0 && visible < claims.length;
  const done = visible === claims.length;
  const run = () => {
    if (visible) return;
    claims.forEach((_, index) => window.setTimeout(() => setVisible(index + 1), 300 + index * 330));
  };
  return (
    <div className="note-faith-audit" aria-labelledby="claim-audit-title">
      <h3 id="claim-audit-title">Run Claim Audit</h3>
      <button type="button" onClick={run} disabled={visible > 0} className={done ? "is-done" : ""} aria-describedby="claim-audit-status">
        <span>{done ? "✓" : "→"}</span>
        {done ? "Audit complete — 4 / 7 supported" : running ? "Analyzing claims…" : "Run Claim Audit"}
      </button>
      <div className="note-faith-table-wrap">
        <table>
          <caption className="sr-only">Seven atomic claims and their audit status</caption>
          <thead><tr><th>Claim extracted from answer</th><th>Status</th></tr></thead>
          <tbody>{claims.map((claim, index) => (
            <tr key={claim.text}>
              <td>{claim.text}</td>
              <td>{index < visible && <span className={`note-faith-badge ${claim.state}`}>{claim.label}</span>}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p id="claim-audit-status" className="note-faith-result" aria-live="polite">{done ? "Audit complete, 4 / 7 supported. The answer feels complete, but only 57% of its atomic claims are fully supported. Paragraph-level scoring would hide both unsupported claims and the partially wrong plan constraint." : "Run the audit to classify each claim."}</p>
    </div>
  );
}

function GateBars() {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="note-faith-gates">
      {gates.map(([label, tag, pct, score, color]) => (
        <div className="note-faith-gate" key={label}>
          <div className="note-faith-gate-label">{label} <span className={`note-faith-gate-badge ${tag}`}>{tag}</span></div>
          <div className="note-faith-gate-track"><i style={{ width: ready ? `${pct}%` : "0%", background: color }} /></div>
          <strong aria-label={`${label} target ${score}`}>{score}<small>TARGET</small></strong>
        </div>
      ))}
    </div>
  );
}

function DoneChecklist() {
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const toggle = (index: number) => setChecked(current => {
    const next = new Set(current);
    next.has(index) ? next.delete(index) : next.add(index);
    return next;
  });
  return (
    <div className="note-faith-checklist">
      {checklist.map(([label, text], index) => (
        <button type="button" key={label} onClick={() => toggle(index)} className={checked.has(index) ? "checked" : ""} aria-pressed={checked.has(index)} aria-label={`${checked.has(index) ? "Completed" : "Mark complete"}: ${label}`}>
          <span className="note-faith-check" aria-hidden="true">✓</span>
          <span><strong>{label}</strong> {text}</span>
        </button>
      ))}
    </div>
  );
}

export default function FaithfulnessEnhancements({ section }: { section: number }) {
  return (
    <>
      {section === 1 && <TriadDiagram />}
      {section === 4 && <DiagnosticDiagram />}
      {section === 5 && <ClaimAudit />}
      {section === 6 && <PipelineDiagram />}
      {section === 9 && <GateBars />}
      <div className="note-faith-callout">
        <strong>Engineering example — {examples[section - 1].label}:</strong>{" "}
        {examples[section - 1].text}
      </div>
      {section === 11 && <DoneChecklist />}
    </>
  );
}
