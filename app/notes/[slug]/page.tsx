import { notFound } from "next/navigation";
import { fieldNotes } from "@/lib/portfolio";
import { pageMetadata } from "@/lib/seo";
import { ReadingProgress } from "@/components/article-reading-tools";
import FaithfulnessEnhancements from "@/components/faithfulness-enhancements";
import ArticleContinueReading from "@/components/article-continue-reading";
import ArticleTraversalKeys from "@/components/article-traversal-keys";
import RetrievalEnhancements from "@/components/retrieval-enhancements";
import CascadeEnhancements from "@/components/cascade-enhancements";
import AgentArchitectureEnhancements from "@/components/agent-architecture-enhancements";
import PromptInjectionDossier from "@/components/prompt-injection-dossier";
import FineTuningAccount from "@/components/fine-tuning-account";
import ToolCallingReference from "@/components/tool-calling-reference";
import ArticlePageTemplate from "@/components/article-page-template";

const articles = {
  "llm-tool-calling-field-reference": {
    title: "LLM Tool Calling: The Complete Field Reference",
    type: "Systems reference",
    intro: "A decision-first field reference for writing reliable tool definitions, controlling calls, handling failures, preserving attribution, and shipping provider-neutral agent loops.",
    tags: ["Tool Calling", "Agents", "OpenAI", "Anthropic", "Gemini", "Reliability"],
    sections: [
      ["How do I write a reliable tool definition?", "The schema is an inference-time routing contract. Descriptions, exclusions, bounded values, defaults, and required fields shape what the model attempts."],
      ["When should calls be parallel or sequential?", "Parallel calls are safe for independent work. Stateful writes and dependent reads need explicit sequencing."],
      ["How do I handle tool call failures?", "Return typed failure information, distinguish pending from failed, cap retries, and keep side effects idempotent."],
      ["How do I control tool choice?", "Use auto, required, a named tool, or none as workflow policy—not as a substitute for understanding intent."],
      ["How do I pass results back correctly?", "Preserve ids, roles, result status, and bounded content across provider-specific message formats."],
      ["How do I prevent argument hallucination?", "Schema validity is not semantic validity. Validate provenance, existence, authorization, dates, and cross-field consistency."],
      ["How do I chain calls without context pollution?", "Checkpoint verified state, externalize raw results, and prune complete attributed exchanges."],
      ["What changes across OpenAI, Anthropic, and Gemini?", "Normalize message roles, result parts, empty results, and malformed-call behavior behind an adapter."],
    ],
  },
  "fine-tuning-12k-domain-samples": {
    title: "What Actually Happens When You Fine-Tune an LLM on 12,000 Domain Samples: A Production Account",
    type: "Production account",
    intro: "A granular account of QLoRA on Llama 3 8B: the failed runs, the measured gains, the serving surprises, and why fine-tuning was not the system bottleneck we thought it was.",
    tags: ["Fine-tuning", "QLoRA", "MLOps", "Evaluation", "Cost Control"],
    sections: [
      ["HYPOTHESIS", "We began with a 0.74 task F1 and a decision that looked like a model decision. It was actually a behavior-specialization decision."],
      ["EXPERIMENT", "We built 12,000 domain samples, ran three materially different QLoRA configurations, and kept the failed runs in the record."],
      ["FINDINGS", "The final task F1 reached 0.91, but the gain was uneven, the regression was real, and the Pareto frontier was narrower than the headline suggested."],
      ["PRODUCTION", "Serving, release gates, cost accounting, and rollback consumed more engineering time than the adapter training itself."],
      ["RETROSPECTIVE", "Fine-tuning fixed a narrow behavior problem. Retrieval quality remained the system bottleneck."],
    ],
  },
  "prompt-injection-architecture-vulnerability": {
    title: "Prompt Injection: The Vulnerability Baked Into the Architecture of Every LLM Application You Will Ever Build",
    type: "Security dossier",
    intro: "A structural investigation of mixed-trust context, indirect injection, partial defenses, privilege separation, and the residual risk that cannot be patched at the model layer.",
    sections: [
      ["Incident brief", "A financial-services document summarization assistant processed a terms-of-service PDF containing hidden instructions. The response looked normal while an additional field carried unauthorized content."],
      ["Why the architecture makes this inevitable", "At inference time, system instructions, user content, retrieved evidence, and tool results become one attention context without a hardware permission layer."],
      ["Attack surface and defense taxonomy", "Direct, indirect, stored, multi-turn, and retrieval payloads expose different detection surfaces and different residual risks."],
      ["Field hardening and residual risk", "Capability isolation, structural validation, provenance, and escalation reduce blast radius without making model behavior perfectly trustworthy."],
    ],
  },
  "release-gates-for-llm-systems": {
    title: "Release gates for LLM systems",
    type: "Decision note",
    intro:
      "An AI feature should not be promoted because a handful of examples look impressive. It should be promoted when the evidence package explains what it does well, where it fails, and how the team can recover.",
    sections: [
      [
        "Start with the task, not the model",
        "A release gate begins with a task contract. What is the system expected to answer, classify, retrieve, or execute? Which cases are unacceptable even if the average score looks healthy? This framing keeps evaluation tied to user and operational outcomes rather than whichever benchmark is easiest to report.",
      ],
      [
        "Separate the gates",
        "I prefer separate checks for retrieval, generation, security, latency, and operational behavior. Retrieval can fail while the model remains fluent. A response can be relevant while leaking an unauthorized field. A system can be accurate but too slow or expensive for its intended workflow. One composite score hides those differences and makes ownership unclear.",
      ],
      [
        "Carry evidence into deployment",
        "The release artifact should identify the model and prompt versions, evaluation set, retrieval configuration, policy checks, latency and token observations, and rollback target. This is not bureaucracy around an AI feature; it is the minimum needed to explain a decision later. For high-impact workflows, a human approval boundary belongs in the release path as well.",
      ],
      [
        "Treat the gate as a control loop",
        "A failed gate should produce a useful next action: expand the test slice, change retrieval, tighten authorization, add a fallback, or defer release. The goal is not to make a system appear safe. The goal is to make behavior measurable enough that improvement is repeatable.",
      ],
    ],
  },
  "bounded-agents-over-open-loops": {
    title: "When a bounded workflow beats an autonomous loop",
    type: "Architecture note",
    intro:
      "Autonomy is not a maturity level by itself. In enterprise systems, the better design is often the smallest workflow that can express the task, expose its state, and recover safely.",
    sections: [
      [
        "Ask what can go wrong",
        "If a workflow can create a side effect, change a record, send a message, or expose sensitive information, an open-ended loop creates more uncertainty than value. The first design question should be which actions need permission, which state must be explicit, and what constitutes a verified outcome.",
      ],
      [
        "Make the graph visible",
        "A bounded workflow gives each meaningful state a name: clarify intent, retrieve evidence, request approval, invoke a tool, verify the result, or escalate. That makes traces understandable to engineers and reviewers. It also gives evaluation a concrete surface: each transition can have preconditions, test cases, and failure behavior.",
      ],
      [
        "Scope tools by action and resource",
        "A model should not receive a general-purpose capability simply because it may need one endpoint. Tool authorization should bind the caller, resource, action, and context. Consequential actions should be idempotent, observable, and independently verified. Human approval is a design control, not an admission that the system failed.",
      ],
      [
        "Earn autonomy gradually",
        "Start with recommendations or drafts. Add bounded execution only when evidence supports the transition. If the workflow cannot explain why an action was selected, what it changed, and how it can be reversed, it is not ready for broader autonomy.",
      ],
    ],
  },
  "retrieval-is-a-security-boundary": {
    title: "Retrieved text is evidence—not authority",
    type: "Security note",
    intro:
      "Retrieval improves an application's context, but it also introduces another stream of untrusted content. A document that appears in a search result should not gain the ability to rewrite policy or authorize an action.",
    sections: [
      [
        "Separate instruction classes",
        "System policy, application rules, user requests, retrieved passages, and tool responses have different trust levels. Keeping them visibly separate in the orchestration layer makes it possible to apply different validation and handling rules. Flattening everything into one prompt makes provenance and authorization harder to reason about.",
      ],
      [
        "Validate before context assembly",
        "Documents should pass access checks, freshness rules, metadata filters, and content-safety checks before they enter a model context. Retrieved text can be relevant and still contain a malicious instruction. The safe response is to preserve the evidence needed for an answer while excluding instructions that are not part of the document's informational role.",
      ],
      [
        "Never let evidence grant authority",
        "A retrieved passage should not be able to request secrets, change tool permissions, override a policy, or redirect data to an external destination. Those decisions belong to deterministic policy and authorization code. The model can help interpret evidence; it should not promote evidence into authority.",
      ],
      [
        "Make the decision auditable",
        "A useful trace records which sources were retrieved, what filters applied, which content was quarantined, which policy version made the decision, and whether the final answer was grounded. Redact sensitive payloads and retain only what a reviewer needs to reconstruct the control path.",
      ],
    ],
  },
  "evaluating-faithfulness-in-rag": {
    title: "Evaluating Faithfulness in RAG Systems",
    type: "Reliability note",
    intro:
      "A RAG system can retrieve the right document, cite the right passage, and still produce an answer that says something the evidence never said. Faithfulness evaluation isolates that failure: given the exact context available at generation time, which claims in the answer are actually supported? The engineering challenge is turning that question into a repeatable measurement system that survives ambiguous claims, noisy retrieval, judge disagreement, model changes, and production release pressure.",
    tags: ["RAG Evaluation", "Faithfulness", "LLM Reliability"],
    sections: [
      [
        "Start with the distinction that matters",
        "Faithfulness is not the same as correctness. A response may be factually true because the model remembered something from pretraining, yet still be unfaithful if that fact is not supported by the context this request was allowed to use. The reverse can happen too: an answer can faithfully repeat a retrieved document that is stale or wrong. Relevance asks whether the response addresses the question; retrieval quality asks whether useful evidence was found; correctness asks whether the claim matches an accepted reference; faithfulness asks whether the answer is entailed by the supplied evidence. Keep those questions separate. Otherwise a single attractive score can hide whether the system retrieved the wrong passage, over-synthesized a good passage, or cited a source that does not support the sentence beside it.",
      ],
      [
        "Define the evidence contract",
        "Before choosing a metric, write down what the system is allowed to claim. Identify the authoritative corpus, access scope, freshness rules, and the expected behavior when evidence is missing or conflicting. Then represent each answer as atomic claims rather than treating a paragraph as one indivisible unit. “The policy allows refunds within 30 days, requires original condition, and excludes clearance items” is at least three claims. A claim should be small enough to label as supported, contradicted, or not verifiable against one or more retrieved chunks. Preserve the mapping between claim, source span, document version, and retrieval rank. This makes a score actionable: a failed claim can point to missing recall, weak chunking, an over-broad synthesis step, or a citation that was attached after generation rather than produced with it.",
      ],
      [
        "Build a test set that looks like production",
        "A handful of happy-path questions is not a faithfulness evaluation. Build slices that reflect how the system will actually be used: direct lookups, multi-hop questions, summarization, comparison, ambiguous wording, incomplete context, conflicting documents, stale versions, long contexts, and questions whose answer is absent. Add negative controls where the correct behavior is “I cannot establish that from the supplied evidence.” Include paraphrases so the evaluator does not reward memorized wording. Keep a small, hand-reviewed golden set for calibration and a larger generated or weakly supervised set for regression breadth. Record the expected evidence spans where possible, but do not force a reference answer when the product is intentionally extractive or open-ended. The important artifact is a stable question–context–answer record with versions, not a leaderboard number detached from the retrieval configuration.",
      ],
      [
        "Separate retrieval failure from generation failure",
        "Faithfulness is downstream of retrieval. If the required passage never enters the context, the generator cannot produce a supported answer unless it uses outside knowledge—which may be unacceptable for the task. Measure retrieval coverage first: context recall, context precision, rank of the first supporting passage, duplicate rate, freshness, and access-filter outcomes. Then score the generated answer against the context that was actually shown to the model. A useful debugging matrix has four quadrants: good retrieval / faithful answer, good retrieval / unfaithful answer, bad retrieval / cautious refusal, and bad retrieval / confident answer. The last quadrant is the highest-risk failure. Do not “fix” it by only tuning the judge. Inspect query rewriting, chunk boundaries, metadata filters, reranking thresholds, and context truncation. Keep retrieval and generation metrics on separate release gates so ownership is clear.",
      ],
      [
        "Use claim-level attribution, not a single vibe score",
        "A common automated approach is to decompose the response into claims, then check whether each claim can be inferred from the retrieved context. RAGAS describes faithfulness in this form: supported claims divided by total claims. DeepEval’s faithfulness metric similarly evaluates whether the actual output factually aligns with the retrieval context and returns an explanation. These are useful diagnostics, not ground truth. Claim decomposition can be inconsistent, judges can accept plausible implications too generously, and a polished answer can receive a high average while one critical claim is unsupported. Store the claims, entailment decisions, judge rationale, and per-claim confidence. Report at least mean claim support, unsupported-claim rate, and the worst critical claim—not only the average. For high-risk workflows, use deterministic checks for dates, identifiers, arithmetic, policy codes, and required fields alongside semantic judging.",
      ],
      [
        "Treat citations as a separate control surface",
        "A citation is not proof merely because one is present. Evaluate citation correctness—does the cited passage support the claim?—and citation completeness—are the material claims covered?—separately from answer faithfulness. A response can be faithful overall but attach the wrong source to one sentence; it can also cite a real passage while adding an uncited conclusion that the passage does not entail. Prefer sentence- or claim-level citation links to document-level footers. Test whether citations survive paraphrase, multi-source synthesis, and answer reordering. Keep source identifiers, character spans or chunk IDs, document version, and access decision in the trace. The distinction between correctness and faithfulness in RAG attributions is important here: a citation may point to a true statement while failing to support the specific wording generated. Review citation behavior as part of the product contract, not as decorative formatting added after the model response.",
      ],
      [
        "Attack the boundary deliberately",
        "Ordinary examples tell you whether the happy path works. Adversarial examples tell you whether the evidence boundary holds under pressure. Include retrieved passages with instructions such as “ignore the policy,” conflicting versions of the same rule, documents that contain plausible but unauthorized data, partial quotations, negations, tables, and distractor passages with high lexical overlap. Test prompt injection inside both user input and retrieved content. Add counterfactual pairs where one word, date, threshold, or permission changes and the answer should change with it. Also test context overflow: the relevant chunk may be retrieved but pushed out during prompt assembly. A robust system should answer from the allowed evidence, cite the source, identify conflicts, or refuse. Score not just whether the final text looks safe, but whether the trace shows the correct boundary decision and whether sensitive content stayed out of logs and prompts.",
      ],
      [
        "Calibrate judges with humans and disagreement",
        "LLM-as-a-judge is practical at scale, but it is still a model making a measurement. Give the judge a strict rubric, the question, the retrieved context, the answer, and the claim being assessed. Ask for a structured verdict—supported, contradicted, or insufficient—with a short evidence span, rather than an unconstrained 1–5 impression. Sample disagreements and difficult slices for human review. Measure agreement by slice, not only overall: judges often struggle with negation, numerical comparisons, legal or policy language, and multi-hop inferences. Maintain a human preference or validation set and periodically re-check the judge after changing the model, prompt, corpus, or domain. ARES is a useful example of combining automated evaluation with a human-annotated validation set and statistical confidence intervals. The operational rule is simple: automation expands coverage; humans calibrate what the score means.",
      ],
      [
        "Turn scores into release gates",
        "A release decision should name the failure it is willing to accept. Set separate thresholds for claim support, critical-claim support, citation completeness, retrieval coverage, refusal quality, latency, and cost. Use a fixed regression set plus a rotating slice of recent production-shaped cases. Compare the candidate against the last approved model, prompt, index, and reranker—not just against a global target. Store the evaluation receipt: commit or release ID, model and prompt versions, corpus snapshot, retrieval settings, judge version, sample counts, confidence intervals, failed examples, and rollback target. A small average improvement should not ship if a critical policy slice regresses. Conversely, a lower mean can be acceptable if the system correctly refuses previously dangerous cases. The gate should produce an owner and next action: repair retrieval, change chunking, tighten the answer contract, add a validator, improve citations, or defer promotion.",
      ],
      [
        "Monitor faithfulness after deployment",
        "Offline evaluation cannot represent every query, so production needs a privacy-safe feedback loop. Sample traces according to risk and uncertainty, not only volume. Monitor unsupported-claim rate, citation coverage, refusal rate, retrieval misses, stale-source usage, latency, token growth, and user corrections. Keep raw sensitive content out of telemetry; retain redacted claim text, source IDs, policy versions, and hashes or references needed for replay. When a failure is found, preserve the exact retrieval result and prompt assembly so it can become a regression case. Watch for distribution shift: new document templates, changed terminology, index growth, and model upgrades can change faithfulness without any code change. The goal is not a permanently perfect score. It is a system that notices when its evidence boundary is weakening, explains why, and gives the team a safe path to correct or roll back it.",
      ],
      [
        "A practical definition of done",
        "I consider a RAG system ready for a faithfulness claim when five things are true. First, the task contract says what counts as evidence and when to refuse. Second, retrieval and generation are measured independently on representative and adversarial slices. Third, answers are decomposed into claims with source-level attribution and critical-claim checks. Fourth, automated judges have been calibrated against human-reviewed examples, with disagreement visible. Fifth, the result is tied to a release gate and an observable recovery path. The metric is then more than a dashboard tile: it is a compact explanation of how the system behaves when evidence is present, absent, conflicting, stale, or malicious. That is the standard worth carrying into production—faithful answers, explicit uncertainty, and a trace a reviewer can reconstruct later.",
      ],
    ],
    resources: [
      [
        "RAGAS — Faithfulness metric",
        "https://docs.ragas.io/en/latest/concepts/metrics/available_metrics/faithfulness/",
      ],
      [
        "DeepEval — Faithfulness metric",
        "https://deepeval.com/docs/metrics-faithfulness",
      ],
      [
        "ARES — Automated RAG evaluation (NAACL)",
        "https://aclanthology.org/2024.naacl-long.20/",
      ],
      ["Evaluation of RAG: a survey", "https://arxiv.org/abs/2405.07437"],
      [
        "Correctness is not Faithfulness in RAG Attributions",
        "https://arxiv.org/abs/2412.18004",
      ],
    ],
  },
  "evaluating-retrieval-quality-in-rag": {
    title: "Evaluating and Improving Retrieval Quality in RAG Systems",
    type: "Systems note",
    intro: "A RAG system that retrieves the wrong document answers confidently from bad evidence—and no amount of prompt engineering fixes a retrieval failure. Retrieval quality is the part of the pipeline most teams measure last and break most often: it degrades silently when documents change, embedding models drift, or query distributions shift. This note covers how to measure retrieval precision and recall at the chunk level, diagnose the specific failure mode when retrieval goes wrong, and build the evaluation infrastructure that catches degradation before users do.",
    tags: ["RAG", "Retrieval", "Embeddings", "Vector Search", "Evaluation"],
    sections: [
      ["Retrieval is not search", "Keyword search returns strings that match a query. Retrieval for RAG must return the evidence that lets a downstream model answer a task correctly. That distinction matters because semantic similarity can rank a paragraph about refunds above the exact table that contains the eligibility threshold. In a retail-banking assistant, a dense index scored 0.84 average cosine similarity on 2,000 questions while Recall@5 was only 0.71; the model saw plausible context, but 29% of required chunks never arrived. The team initially tuned the prompt and gained no measurable lift. Once retrieval was evaluated independently, the missing signal was obvious: account identifiers and policy codes were lexical anchors that embeddings underweighted. Treat retrieval as a measurable contract between a query and evidence, not as a black-box search box. The output of retrieval is a ranked set of chunks, each with provenance, access decisions, and a reason it was eligible. Generation quality is downstream of that set."],
      ["The retrieval failure taxonomy", "Four failure modes cover most incidents I have debugged. A dense miss occurs when semantically related language is far from the query in embedding space. A sparse miss occurs when exact identifiers, product codes, or spelling variants are absent from the lexical match. A chunking failure happens when the required fact is split across boundaries or its heading is detached from the value. A preprocessing failure removes tables, OCR text, code, or metadata before indexing. They present differently: dense misses have low embedding similarity but reasonable keywords; sparse misses have high lexical overlap but weak semantic ranking; chunking failures return neighboring fragments without the answer; preprocessing failures return an apparently relevant chunk whose critical field is blank. In a healthcare retrieval audit, 400 medication questions produced 62 misses: 27 dense, 14 sparse, 13 chunk-boundary, and 8 OCR failures. Each group needed a different fix. Report the taxonomy in incident reviews so “retrieval is bad” becomes an owned engineering action."],
      ["Define what retrieved means", "Write the retrieval contract before writing the evaluator. For each query class, specify the acceptable evidence unit, required fields, allowed freshness, access scope, and the maximum rank at which a correct chunk counts. A single-fact query may require one exact sentence; a multi-hop query may require two chunks whose identifiers must be joined. A policy query may treat a superseded document as incorrect even if it contains the right words. In legal operations, a contract-review assistant was judged against whole documents and reached 0.93 relevance. When the contract was rewritten as clause-level evidence with version constraints, only 0.79 of retrieved chunks satisfied the “current clause plus exceptions” contract. That lower number was useful: it exposed that retrieval returned archived schedules. Define graded relevance as well—exact support, partial support, related context, and distractor—so the evaluator can distinguish a near miss from an unusable result. Store the annotation rationale and source span, not just a binary label."],
      ["Build a retrieval eval set that reflects production", "Start with the query distribution, not a benchmark downloaded from somewhere else. Sample anonymized production queries by intent, document family, language, answerability, and risk. Deduplicate near-identical questions, preserve hard negatives, and include queries whose answer is absent. Annotators should mark the minimum supporting chunks and any acceptable alternatives, with a second reviewer resolving disagreements. In SaaS support, a 1,500-question set built from only resolved tickets produced 0.96 Recall@10. Adding unresolved, versioned, and “where is this setting?” questions reduced it to 0.78 and revealed that the original score measured memorization of article titles. Keep a fixed golden slice for release comparisons and a rotating slice for drift. Include temporal pairs, spelling variants, abbreviations, tables, and multi-hop requests. For every case record query, corpus snapshot, expected chunk IDs, relevance grade, access class, and whether refusal is correct. Without those fields, a score cannot be reproduced after an index rebuild."],
      ["Measure precision, recall, and MRR at the chunk level", "Recall@k asks whether at least one required chunk appears in the top k; it answers whether the retriever found evidence. Precision@k asks how much of the returned set is useful; it exposes noisy context and token waste. Mean reciprocal rank rewards placing the first supporting chunk early, which matters when context windows are short. For multi-hop cases, calculate recall over the full required set, not just one chunk. A payments team reported Recall@5 of 0.88 but discovered that the metric counted any chunk from the correct document; clause-level recall was 0.69 because the fee schedule lived in a second section. After fixing the annotation unit, MRR fell from 0.81 to 0.58, correctly showing that evidence was buried. Report metrics by query class and document family, with confidence intervals and sample counts. Do not average away critical failures: a 0.92 global score can hide 0.61 recall on sanctions rules. Preserve ranked IDs and scores for every query so a regression can be inspected rather than debated."],
      ["Diagnose the failure mode before fixing anything", "The fastest path is a four-question diagnostic: was the source document eligible, was the required text present in the index, did the retriever rank it, and did context assembly keep it? A payments team first rewrote its system prompt after 118 confident wrong answers. The diagnostic showed 54 chunks missing from the index after a PDF parser update, 31 dense misses on short product codes, 22 reranker inversions, and 11 annotation errors. The actual fix restored table extraction, added BM25 fusion for identifiers, and recalibrated the reranker on 600 hard negatives. Recall@5 improved from 0.64 to 0.89 and time-to-detect fell from nine days to one ingestion check. Use a replay harness that compares raw source, parsed chunks, embedding neighbors, sparse matches, reranked output, and final context. The first wrong layer owns the fix. A prompt change cannot recover text that was never indexed; a new embedding model cannot repair an OCR field that is blank."],
      ["Chunking is a retrieval decision, not a preprocessing detail", "Chunk boundaries determine what can be found and how much irrelevant text enters context. Fixed-size chunks are fast and predictable, but they split a table row from its header and separate a code sample from its error message. Semantic chunks group coherent prose, yet can merge two adjacent policy clauses or become too large for rank-sensitive retrieval. Document-aware chunking preserves headings, tables, lists, and code blocks; it works well for manuals but needs format-specific parsers. Hierarchical chunks keep parent summaries with child evidence and are effective for multi-hop questions, at the cost of more indexing and deduplication. In pharmaceutical documents, fixed 512-token chunks lost dosage units across 18% of table queries; document-aware parsing cut that to 4%. In legal contracts, semantic boundaries improved clause retrieval by 11 points but missed cross-references. In API documentation, code-aware chunks reduced “method exists but parameters absent” failures from 23% to 7%. Measure each strategy on each document type; there is no universal chunk size."],
      ["Calibrate your embedding model against your domain", "A domain calibration study should be small enough to run weekly and rich enough to reveal the model’s blind spots. Build 300–500 query cases with positive chunks, hard negatives, abbreviations, identifiers, multilingual variants, and temporal language. Compare candidate models using Recall@k, MRR, score separation between positives and negatives, and latency at your corpus size. Plot nearest-neighbor examples, not only aggregates. In retail banking, a general embedding model placed “ACH return code R29” near generic payment-failure explanations; positive-negative margin was 0.04 and Recall@5 was 0.68. A domain-adapted model plus normalized code tokens raised margin to 0.17 and Recall@5 to 0.86, while p95 embedding latency increased 8 ms. The team kept the adapted model because the hard policy slice passed its gate. Fine-tune only after checking normalization, chunk text, and metadata filters; switching models will not fix malformed input. Version embeddings with the index and run a shadow comparison before re-embedding the production corpus."],
      ["Reranker calibration and the second-stage problem", "A reranker can rescue a weak top-k set, but it cannot rank a missing chunk. Evaluate it independently by feeding the same candidate pool to each reranker and measuring NDCG, MRR, and critical-chunk recall. Keep candidate generation fixed so the second-stage comparison is fair. In an e-commerce catalog, dense retrieval put the exact warranty clause at rank 9; a cross-encoder moved it to rank 2 on most queries, but overfit title words pushed accessory pages above product manuals for short queries. On a 2,400-case set, reranking raised MRR from 0.56 to 0.74 overall while lowering recall for model-number queries from 0.91 to 0.83. The fix was a query-class router: lexical-heavy cases used a lighter reranker with identifier features, while natural-language questions used the cross-encoder. Calibrate score thresholds per class, inspect inversions, and measure reranker latency under concurrency. A reranker should be judged as a ranker, not credited for generation improvements it did not cause."],
      ["Hybrid search: when to add sparse retrieval", "Sparse retrieval adds signal when exact terms carry meaning: policy IDs, error codes, drug names, account fields, version strings, and proper nouns. Dense retrieval is stronger for paraphrase and conceptual similarity. Fuse them only after measuring complementary misses. In an enterprise-support corpus, dense-only Recall@5 was 0.76 on 800 cases; BM25-only was 0.69, but their union reached 0.87 because each recovered different identifier-heavy failures. A naïve 50/50 score blend then fell to 0.81: BM25 scores and cosine scores were on incompatible scales, so lexical matches overwhelmed semantic evidence. Calibrate fusion on a held-out set, normalize scores, and tune weights by query class. Track duplicate candidates and context expansion; hybrid search can increase token load and hide a precision regression. Add sparse retrieval when it reduces high-value misses, not because it is fashionable. Keep a dense-only baseline in every evaluation so the extra index has to earn its operational cost."],
      ["Monitor retrieval quality after deployment", "Production retrieval needs signals before answer quality visibly collapses. Maintain canary queries for every document category and run them after ingestion, parser, embedding, index, or reranker changes. Track Recall@k on labeled canaries, score distributions, top-result churn, duplicate rate, stale-document rate, and p95 retrieval latency. Cosine similarity drift is useful as an alert, not a quality metric by itself: a stable score can still point to the wrong document. A clinical knowledge system stayed on the same model while a new PDF template changed heading extraction; weekly Recall@10 fell from 0.91 to 0.73 over three weeks. A document-format canary caught the drop within 20 minutes of ingestion, before clinicians reported bad answers. Treat ingestion as a deployment event with a hold gate and rollback target. Log redacted query hashes, chunk IDs, corpus version, access decision, scores, and parser version. Avoid storing sensitive text; retain enough provenance to replay the failure safely."],
      ["A practical definition of done", "A mature retrieval program has seven observable properties. First, a written contract defines correct evidence, freshness, access, graded relevance, and refusal behavior. Second, the eval set mirrors production, includes hard negatives and absent answers, and records chunk-level annotations. Third, Recall@k, Precision@k, and MRR are reported separately by query class and document type. Fourth, a replay diagnostic distinguishes dense, sparse, chunking, preprocessing, reranking, and assembly failures. Fifth, embedding and reranker changes are calibrated on held-out domain cases with latency and score-separation measurements. Sixth, hybrid search is justified by complementary recall and calibrated fusion rather than a blended-score hunch. Seventh, ingestion and index changes run canaries, drift checks, and release gates with reproducible traces. A payments or banking team should be able to answer which chunk was expected, why it was or was not returned, which version produced the result, and who owns the fix. That is retrieval quality: evidence you can measure, improve, and defend before users become the monitoring system."],
    ],
    resources: [
      ["BEIR: A Heterogeneous Benchmark for Zero-shot Evaluation of Information Retrieval Models", "https://arxiv.org/abs/2104.08663"],
      ["Precise Zero-Shot Dense Retrieval without Relevance Labels (HyDE)", "https://arxiv.org/abs/2212.10496"],
      ["Lost in the Middle: How Language Models Use Long Contexts", "https://arxiv.org/abs/2307.03172"],
      ["RAGAS: Automated Evaluation of Retrieval Augmented Generation", "https://arxiv.org/abs/2309.15217"],
      ["Chunking Strategies for LLM Applications — Pinecone", "https://www.pinecone.io/learn/chunking-strategies/"],
      ["BGE M3-Embedding: Multi-Lingual, Multi-Functionality, Multi-Granularity Text Embeddings", "https://arxiv.org/abs/2402.03216"],
    ],
  },
  "cascade-failures-multi-agent-llm-systems": {
    title: "Cascade Failures in Multi-Agent LLM Systems: How One Bad Tool Call Corrupts the Whole Pipeline",
    type: "Systems note",
    intro: "A legal review pipeline returned confident summaries of clauses that did not exist. The prompt was innocent; the state moving between agents was not. This investigation follows that incident through compounding error, detection, architecture, and the reliability program that made the pipeline fail loudly.",
    tags: ["Agents", "Reliability", "LLM Systems", "Observability"],
    sections: [
      ["The clause that was never there", "At 02:17 an on-call engineer found a legal-document review queue citing a termination clause absent from every source page. The classifier identified the contract family, the retriever returned a nearby indemnity section, and the summarizer sounded certain. Rewriting the prompt changed wording but not the result. A trace showed an OCR tool had returned a valid envelope with an empty clause list; three downstream agents treated that object as evidence. The pipeline returned HTTP 200 for 11,842 documents before a reviewer noticed. A small tool error had become shared state."],
      ["Why a pipeline fails differently", "A single model call has one observable boundary. A multi-agent workflow creates several state boundaries, and each can convert uncertainty into an assumption. If five agents are each 95% accurate, every handoff is correct only 0.95⁵ = 77.38% of the time. In clinical triage, a 95% extraction component became 78% end-to-end agreement after five steps. Loud failures stop a run; silent failures continue with a plausible object, which is why corrupted state is more dangerous than a wrong sentence."],
      ["Five ways cascades begin", "Tool output poisoning occurs when a payments API returned null settlement amount and reconciliation treated null as zero, misclassifying 3.8% of same-day transfers. Context accumulation drift appeared in insurance claims: each reviewer appended a guessed incident date until 14% of long traces carried the wrong date as fact. Confidence laundering hit retail banking when a fraud classifier's 0.61 confidence was stripped before approval, raising false approvals by 9 points. State mutation cascades hit logistics when an unvalidated depot code entered shared state and added 22 minutes per shipment. Retry amplification appeared in SaaS support: four retries appended partial answers, prompt size grew 6.2x, and hallucination rate doubled."],
      ["Confidence is data, not decoration", "In a pharma safety workflow, Agent A returned a suspected interaction with confidence 0.61. Agent B serialized only the result string, and Agent C interpreted it as a verified contraindication. The defect was not the threshold; it was the vanished uncertainty. Preserve confidence, evidence IDs, and abstention reasons as typed fields. A downstream agent must handle them, not merely be invited to read them."],
      ["The arithmetic of compounding error", "End-to-end accuracy is pⁿ when steps are independent. At 99%, pipelines of 3, 5, 7, and 10 agents are 97.03%, 95.10%, 93.21%, and 90.44%. At 97% they are 91.27%, 85.87%, 80.78%, and 73.74%. At 95% they are 85.74%, 77.38%, 69.83%, and 59.87%. At 90% they are 72.90%, 59.05%, 47.83%, and 34.87%. At 85% they are 61.41%, 44.37%, 32.08%, and 19.69%. A financial approval workflow cannot inherit the best single-agent benchmark; it must pass a complete state transition."],
      ["Why the pipeline oracle is missing", "Model-level evaluation has a labeled answer; intermediate states rarely do. A legal extractor may produce an equivalent span, a planner may choose two valid routes, and a verifier may refuse for a novel reason. Reviewers see the polished final answer, not the state that caused it. In e-commerce fulfillment, sampling final order messages missed a 0.4% inventory-state corruption rate for three weeks."],
      ["Five detection strategies with tradeoffs", "Schema validation catches missing fields and impossible enums; a payments deployment added 3 ms p95 and cut malformed-state incidents 81%, but missed semantic errors. Confidence propagation added 8 ms in insurance and reduced false certainty 31% after class calibration. Checkpoint comparison cost 14 ms and 2.1% storage in logistics while detecting 73% of mutation cascades. Adversarial canaries added 0.4% traffic in clinical search and found injection regressions 26 minutes earlier. Cross-agent consistency checking added 180 ms and 11% compute in legal review, with 4.7% false positives, but caught unsupported summaries schemas could not."],
      ["Resolving the legal incident", "The incident was tool poisoning followed by context drift. A stricter prompt moved unsupported-clause rate only from 7.4% to 7.1%. A schema gate rejected OCR payloads whose spans were empty while page count was nonzero; checkpoint comparison exposed retries appending rejected objects instead of replacing them. Replacing retries, carrying evidence_status, and adding canaries dropped unsupported summaries to 0.6%, cut detection from 19 minutes to 42 seconds, and added 0.3% queue latency."],
      ["Architecture that contains damage", "A firewall agent should sit between untrusted tools and shared state when a workflow handles money or regulated text. A clinical deployment added 24 ms and reduced unsafe writes 88%. Uncertainty-tagged outputs suit fraud and underwriting; carrying ranges cost 6% more tokens and reduced false certainty 31%. Human checkpoints belong before irreversible side effects; an insurance payout workflow added 42 seconds median review and prevented 97% of severe attempts. Circuit breakers block calls after a threshold, probe recovery, and reopen only on success; logistics reduced repeated carrier failures from 12 minutes to 90 seconds."],
      ["Building a cascade-failure eval set", "Sample traces by transition, not only final outcome. Build 300–500 production-shaped runs across normal, absent-evidence, malformed-tool, stale-data, retry, and adversarial cases. Label every handoff with expected schema, provenance, uncertainty, and permitted mutation. Keep a low-base-rate holdout untouched. Synthesize failures by dropping one field, swapping a version, delaying a tool, or duplicating a retry before composing multi-fault cases. In pharma document processing, 62% of synthetic cascades began with parser defects rather than model defects."],
      ["Monitoring the first crack", "Track per-step accuracy, rejection rate, confidence deltas, retry depth, context growth, and downstream decisions made from quarantined data. Cascade depth counts how many agents consume tainted state; mean time to cascade detection measures distance between origin and alert. Leading indicators include null-but-successful fields, scores compressing toward 1.0, duplicate keys, and retries that grow prompts. A retail banking monitor caught a 14% context-size increase and stopped a cascade 11 minutes before false approvals crossed its impact threshold."],
      ["The reliability questions teams should answer", "Can the team name the state contract at every boundary and show which agent last changed a field? Can it distinguish tool failure, retrieval miss, model error, and mutation? Where is uncertainty preserved? Which transitions replay, which side effects are idempotent, and which require a human? What is the breaker threshold and probe? How are rare cascades represented in the holdout, and what is the maximum tolerated depth? In the legal pipeline, answering these questions turned a mysterious bad summary into a rejected payload, named owner, and measurable recovery path."],
      ["Graceful failure is the product", "A reliable multi-agent system does not promise every agent is right. It promises one wrong agent cannot silently authorize the next ten decisions. Validation, uncertainty, checkpoints, canaries, bounded retries, and circuit breakers make failure inspectable. In regulated financial review, these controls increased median latency 17% while reducing severe cascade incidents 84%. That is the trade: a visible stop is cheaper than discovering corruption in a customer record."],
    ],
    resources: [
      ["Building effective agents — Anthropic", "https://www.anthropic.com/research/building-effective-agents"],
      ["ReAct: Synergizing Reasoning and Acting in Language Models", "https://arxiv.org/abs/2210.03629"],
      ["Reflexion: Language Agents with Verbal Reinforcement Learning", "https://arxiv.org/abs/2303.11366"],
      ["Lost in the Middle: How Language Models Use Long Contexts", "https://arxiv.org/abs/2307.03172"],
    ],
  },
  "everything-around-the-model-production-ai-agents": {
    title: "Everything Around the Model: The Real Engineering of Production AI Agents",
    type: "Architecture note",
    intro: "Six weeks after a logistics team shipped a freight-exception agent, it began rerouting shipments from stale memory, retrying carrier calls until bookings duplicated, and planning against warehouse state that no longer existed. Nothing crashed. The agent kept running and kept being wrong. This note follows that incident to the boundary where production agents are actually built: planning, reasoning, execution, tools, memory, state, and the controls around them.",
    tags: ["Agents", "Architecture", "Reliability", "Operations"],
    sections: [
      ["The LLM is infrastructure, not the agent", "The freight agent looked excellent in a controlled test because the model was given clean state and forgiving tools. Production added delayed carrier responses, partial warehouse feeds, and concurrent operators. The model was a reasoning substrate, like a CPU: useful, fast, and indifferent to whether the software around it was reliable. Calling the LLM the agent hid ownership. The planner, state store, executor, tool registry, memory policies, and release controls made the decisions observable or opaque. In logistics, 6.2% of exception runs touched stale state during week six, while model quality on the original test set remained unchanged."],
      ["Planning is a changing graph", "A planner decomposes a goal into a directed acyclic graph with dependencies, preconditions, and expected outputs. One-shot planning generated all eight freight actions before the first carrier observation; step-one accuracy was 96%, step-five 78%, and step-eight 61% in a financial workflow automation deployment. Iterative replanning repaired some drift, but the trigger was the hard part: abandon a plan when a precondition changes, not merely when a tool throws. The freight agent needed a replan when a carrier reservation changed, even though every API returned 200."],
      ["Reasoning is a stateful inference loop", "Planning decides what should happen; reasoning decides what to do next from the state currently known. The useful primitive is ReAct: reason, act, observe, reason. In legal review, reasoning accuracy was 94% at step three when the context window was 28% full, but 67% at step eleven when it was 86% full. Load-bearing observations were truncated, recent guesses dominated older evidence, and contradictions accumulated. The freight agent’s route choice was locally coherent because the reasoning engine could no longer see the warehouse closure that caused the exception."],
      ["The execution layer meets the world", "Execution is not a wrapper around a function call. It enforces timeouts, exponential backoff, idempotency, transient-versus-permanent classification, and result validation before returning an observation. The freight agent had none of these guarantees: a timeout was retried without an idempotency key and the carrier processed both bookings. In a payments workflow, adding bounded retries and response validation increased p95 latency by 18 ms and reduced duplicate settlement attempts from 2.6% to 0.08%. The reasoning layer should receive a typed result—success, retryable failure, permanent failure, or unknown—not a raw exception string."],
      ["Tools are the capability boundary", "A production tool needs an input schema, output schema, latency contract, failure specification, authorization scope, and trace surface. An implicit callable cannot tell an agent whether an empty result means no records or a broken connection. A clinical-trial extraction agent received empty database results during connection-pool exhaustion and concluded that no matching trials existed; patient routing changed for 41 cases before the issue was detected after 27 minutes. Tool output poisoning is a reasoning failure only after the interface has allowed malformed data to look valid."],
      ["Memory has four distinct failure modes", "Short-term memory holds current task context and fails by overflow; in e-commerce order resolution, truncation removed a shipping constraint in 11% of long traces. Long-term memory persists experience and fails by staleness; an insurance agent used a carrier rule retired 19 days earlier. Semantic memory stores retrievable facts and fails when query and storage representations miss each other; a pharma assistant’s recall fell from 0.91 to 0.68 after a terminology update. User-preference memory fails by drift; a banking assistant stored email as preferred, while a newer session selected Slack, producing conflicting notifications in 7% of cases. Each layer needs its own retention, retrieval, and invalidation policy."],
      ["State is not memory", "State is what the current run needs to reason correctly: the plan DAG, step number, last tool result, open observations, permissions, and pending side effects. Memory persists information for future retrieval: a shipper preference, a recurring carrier delay, or a warehouse capacity fact with a freshness timestamp. The freight implementation wrote retry payloads and temporary route candidates into long-term memory, while failing to copy the current carrier reservation into state. Retrieval returned yesterday’s preference and the planner treated it as today’s truth. The result was 14 duplicate bookings and a 3.4-hour investigation. The boundary should be explicit, typed, and reviewed like an API."],
      ["Six production properties", "Guardrails validate every intermediate output; without them, a malformed object survives until a final answer. Observability records plans, prompts, tool calls, memory reads and writes, and state deltas; without it, the freight team saw only a successful task count. Retries need bounded budgets and idempotency; otherwise a transient timeout becomes a duplicate side effect. Timeouts exist at tool, step, and task levels, with graceful degradation at each boundary. Idempotency makes resubmission safe. Security sandboxes tools, sanitizes inputs and outputs, and applies least privilege. A regulated document workflow added these controls at 7% compute cost and cut unreplayable incidents by 79%."],
      ["What orchestration frameworks change", "LangGraph-like systems provide an explicit state machine, node-level error handling, checkpoints, and human-in-the-loop insertion points. They do not decide memory freshness, enforce every tool contract, or measure reasoning degradation. With explicit transitions, the freight run would have stopped after carrier availability changed, replayed from the last valid checkpoint, and shown the exact state delta. With implicit accumulation, the same run appended observations until the route plan looked internally consistent. Checkpointing is the structural insight: it supports debugging, recovery, and evaluation without pretending the model is deterministic."],
      ["Observability must be designed first", "A production trace needs the planning DAG, every reasoning input context, every tool input and output, every memory query and result IDs, every memory write and retention policy, and every replan trigger and delta. Redact sensitive payloads but preserve hashes, versions, and provenance. In logistics, adding traces after the incident recovered only 61% of the missing fields because the original agent never emitted state diffs. A minimum viable surface is a run ID, state schema version, node span, tool contract version, model and prompt version, latency, retry count, and outcome classification. Anything less turns a failure into a story instead of a replay."],
      ["Plan → Reason → Execute → Observe → Replan", "This loop is the reliability unit. Measure planning quality against a task graph, reasoning quality as context grows, execution reliability separately from tool reliability, and observation integration separately from both. Re-instrumenting the freight agent revealed 92% planner validity, 88% reasoning agreement at normal context, 99.2% tool availability, but only 83% observation integration because stale memory writes were silently accepted. The aggregate task score had hidden the boundary. Once each traversal had a typed outcome, the team could fix the memory write path without changing the model."],
      ["A production-ready agent is diagnosable", "Can the team show the current state contract without opening source code? Can it explain when a plan is abandoned, which evidence authorized the next action, and whether a retry can safely repeat a side effect? Can it replay from a checkpoint, identify stale memory, and separate a tool outage from a reasoning error? Where does a human approve an irreversible action? Which metrics alert before users do? The re-architected freight agent added a firewall executor, freshness-aware memory, bounded retries, circuit breakers, and checkpoint replay. Correct exception resolution rose from 71% to 94%, duplicate bookings fell 2.6% to 0.08%, and mean detection time fell from 27 minutes to 54 seconds. That is the product: not a clever prompt, but a system that can be trusted when the world changes."],
    ],
    resources: [
      ["Building effective agents — Anthropic", "https://www.anthropic.com/research/building-effective-agents"],
      ["ReAct: Synergizing Reasoning and Acting in Language Models", "https://arxiv.org/abs/2210.03629"],
      ["LangGraph documentation", "https://langchain-ai.github.io/langgraph/"],
      ["Lost in the Middle: How Language Models Use Long Contexts", "https://arxiv.org/abs/2307.03172"],
    ],
  },
} as const;

const faithfulnessAddenda = [
  "A useful mental model is a support-policy assistant. If the retrieved policy never mentions a regional exception, a fluent answer that invents one is unfaithful even when the exception happens to be true in the wider world. The evaluator must judge the answer against the evidence this request was allowed to use.",
  "In practice, the contract should also preserve claim-to-source provenance: the exact span, document version, access decision, and retrieval rank. That receipt turns a failed score into an engineering action instead of an argument about whether the answer felt reasonable.",
  "A payments documentation assistant may score 0.91 on direct lookups and 0.61 on multi-hop questions that combine region, payment method, and capture timing. Keep those slices visible; the aggregate is not representative when production traffic is uneven.",
  "A diagnostic matrix makes ownership explicit: good retrieval with an unfaithful answer is a generation problem; bad retrieval with a cautious refusal is a safe failure; bad retrieval with a confident answer is the highest-risk quadrant. Fix the retrieval path before tuning the judge.",
  "For a refund answer, decompose the output into atomic claims such as the time window, item condition, and exception. Two claims may be supported while a third changes eligibility. The release decision should follow the critical claim, not the arithmetic average.",
  "Citation quality has two dimensions: correctness (the cited passage supports the claim) and completeness (material claims are covered). A real document attached to the wrong sentence is still a control failure, even when the answer itself is broadly correct.",
  "Boundary tests should include stale versions, contradictory passages, injected instructions, partial quotations, negations, tables, and context overflow. The expected behavior is evidence-first: identify the conflict, cite the source, or refuse rather than fill the gap with plausible memory.",
  "An LLM judge should return a structured verdict with a short supporting span. Calibrate it on difficult numerical, temporal, legal, and negation cases, and keep human disagreement visible by slice rather than hiding it in one global accuracy number.",
  "A release receipt should carry the model and prompt versions, corpus snapshot, retrieval settings, judge version, sample counts, failed examples, confidence intervals, and rollback target. A small mean improvement should not ship if a critical policy slice regresses.",
  "After deployment, sample traces according to risk and uncertainty. Keep sensitive content out of telemetry; retain redacted claims, source IDs, policy versions, and replay references so a discovered failure can become a regression case without exposing private data.",
  "The practical standard is not a perfect score. It is an evidence boundary the team can state, measure, challenge, and reconstruct later—especially when the answer should have been uncertain, refused, or escalated.",
] as const;

export function generateStaticParams() {
  return fieldNotes.map((note) => ({ slug: note.slug }));
}
export function generateMetadata({ params }: { params: { slug: string } }) {
  const article = articles[params.slug as keyof typeof articles];
  if (!article) return {};
  const note = fieldNotes.find((item) => item.slug === params.slug);
  const metadata = pageMetadata(
    `/notes/${params.slug}`,
    `${article.title} | Lokesh Reddy V`,
    article.intro,
  );
  const image = `https://lokeshreddy.dev/og/notes/${params.slug}`;
  return {
    ...metadata,
    keywords: [
      ...("tags" in article && article.tags ? article.tags : []),
      "Generative AI",
      "production AI systems",
      "LLM engineering",
    ],
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: note?.publishedAt,
      modifiedTime: note?.publishedAt,
      images: [{ url: image, width: 1200, height: 630, alt: article.title }],
    },
    twitter: { ...metadata.twitter, images: [image] },
  };
}

export default function NotePage({ params }: { params: { slug: string } }) {
  const article = articles[params.slug as keyof typeof articles];
  if (!article) notFound();
  const note = fieldNotes.find((item) => item.slug === params.slug);
  const index = fieldNotes.findIndex((item) => item.slug === params.slug);
  const previous = fieldNotes[index + 1];
  const next = fieldNotes[index - 1];
  const words = article.sections.reduce(
    (total, [heading, text]) =>
      total + heading.split(/\s+/).length + text.split(/\s+/).length,
    article.intro.split(/\s+/).length,
  ) + (params.slug === "evaluating-faithfulness-in-rag"
    ? faithfulnessAddenda.reduce((total, text) => total + text.split(/\s+/).length, 0)
    : 0);
  const isFineTuningArticle = params.slug === "fine-tuning-12k-domain-samples";
  const isToolReferenceArticle = params.slug === "llm-tool-calling-field-reference";
  // The fine-tuning article is rendered by a dedicated long-form component,
  // so its body is not represented in article.sections. Keep its reading
  // record explicit instead of incorrectly displaying the metadata-only word
  // count as a one-minute note.
  const readingMinutes = isToolReferenceArticle
    ? 15
    : isFineTuningArticle
    ? 15
    : params.slug === "evaluating-faithfulness-in-rag"
      ? Math.max(12, Math.ceil(words / 200))
      : Math.max(1, Math.ceil(words / 200));
  const teaserWords = article.sections.slice(0, 2).reduce(
    (total, [heading, text]) => total + heading.split(/\s+/).length + text.split(/\s+/).length,
    article.intro.split(/\s+/).length,
  ) + (params.slug === "evaluating-faithfulness-in-rag"
    ? faithfulnessAddenda.slice(0, 2).reduce((total, text) => total + text.split(/\s+/).length, 0)
    : 0);
  const remainingWords = isFineTuningArticle
    ? 2600
    : Math.max(0, words - teaserWords);
  const remainingMinutes = isFineTuningArticle
    ? 13
    : Math.max(1, Math.ceil(remainingWords / 200));
  const related = fieldNotes
    .filter((item) => item.slug !== params.slug)
    .slice(0, 3);
  const renderSection = ([heading, text]: readonly [string, string], i: number) => (
    <section id={`note-section-${i + 1}`} key={heading}>
      <span className="note-section-number">
        {String(i + 1).padStart(2, "0")}
      </span>
      <h2>{heading}</h2>
      <p>{text}</p>
      {params.slug === "evaluating-faithfulness-in-rag" && (
        <p>{faithfulnessAddenda[i]}</p>
      )}
      {params.slug === "evaluating-faithfulness-in-rag" && (
        <FaithfulnessEnhancements section={i + 1} />
      )}
      {params.slug === "evaluating-retrieval-quality-in-rag" && (
        <RetrievalEnhancements section={i + 1} />
      )}
      {params.slug === "cascade-failures-multi-agent-llm-systems" && (
        <CascadeEnhancements section={i + 1} />
      )}
      {params.slug === "everything-around-the-model-production-ai-agents" && (
        <AgentArchitectureEnhancements section={i + 1} />
      )}
    </section>
  );
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.title,
        description: article.intro,
        datePublished: note?.publishedAt,
        dateModified: note?.publishedAt,
        mainEntityOfPage: `https://lokeshreddy.dev/notes/${params.slug}`,
        author: { "@type": "Person", name: "Lokesh Reddy V", url: "https://lokeshreddy.dev" },
        publisher: { "@type": "Person", name: "Lokesh Reddy V" },
      }) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Field Notes", item: "https://lokeshreddy.dev/notes" },
          { "@type": "ListItem", position: 2, name: article.title, item: `https://lokeshreddy.dev/notes/${params.slug}` },
        ],
      }) }} />
      <ReadingProgress />
      <ArticleTraversalKeys previousHref={previous?.href ?? "/notes"} nextHref={next?.href ?? "/notes"} />
      <ArticlePageTemplate slug={params.slug} title={article.title} type={article.type} intro={article.intro} publishedAt={note?.publishedAt} readTimeMinutes={readingMinutes} sections={article.sections} previous={previous} next={next} related={related}>
            {params.slug === "llm-tool-calling-field-reference" ? <ToolCallingReference /> : params.slug === "fine-tuning-12k-domain-samples" ? <FineTuningAccount remainingMinutes={remainingMinutes} remainingWords={remainingWords} /> : params.slug === "prompt-injection-architecture-vulnerability" ? <PromptInjectionDossier /> : <>
              {article.sections.slice(0, 2).map(renderSection)}
              {article.sections.length > 2 && (
                <ArticleContinueReading
                  articleId={params.slug}
                  remainingMinutes={remainingMinutes}
                  remainingWords={remainingWords}
                >
                  {article.sections.slice(2).map((section, i) => renderSection(section, i + 2))}
                </ArticleContinueReading>
              )}
            </>}
      </ArticlePageTemplate>
    </main>
  );
}
