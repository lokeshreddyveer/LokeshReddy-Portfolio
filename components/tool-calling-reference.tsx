"use client";

import { useMemo, useState } from "react";

type Provider = "OpenAI" | "Anthropic" | "Gemini";

const entries = [
  {
    id: "01",
    question: "How do I write a tool definition that the model actually uses reliably?",
    bite: "The tool passes unit tests, then production traffic selects a neighboring tool or fills a field with a plausible value that no human meant.",
    pattern: "Treat the definition as an inference-time routing contract. Give the tool one job, a concrete positive trigger, a concrete negative trigger, typed parameters, bounded enums, and defaults for values the user did not specify. Put the operational rule in description, not only in a parameter name. The model sees the tool name, top-level description, parameter descriptions, required list, and enum values as a combined decision surface.",
    gap: "You wrote a schema for a validator. The model reads it as a compressed policy document. A field named `date` tells it almost nothing; ‘the requested appointment date in YYYY-MM-DD; never infer a date from today unless the user says today’ does.",
    failures: [
      ["Right tool, wrong boundary", "The model calls `search_customers` for a request that needs `get_customer`, then invents a filter. The descriptions overlap.", "Give each tool a mutually exclusive purpose and say when not to use it."],
      ["Type-valid nonsense", "An enum accepts `standard`, but production sends `standard_plus`; the model silently chooses the nearest value.", "Model the real domain or reject the request explicitly; do not hide unsupported values."],
      ["Developer-language drift", "A description says ‘hydrate the principal object’ and argument accuracy collapses outside the team that wrote it.", "Write descriptions as user-intent rules with examples and exclusions."],
    ],
    provider: "The selection signal is conceptually the same across all three providers. The wire format differs, but description quality, bounded values, and explicit exclusions drive behavior in each.",
    note: "A billing lookup tool worked perfectly in staging because every test used the word ‘invoice’. Production users said ‘what did we charge them?’ The model selected a payment-history tool because the description was written for developers, not for user language.",
  },
  {
    id: "02",
    question: "When should I use parallel tool calls versus sequential tool calls?",
    bite: "The model emits two calls in one response and your executor assumes the array is ordered, or two stateful writes race each other.",
    pattern: "Parallel calls are safe when operations are independent, read-only or idempotent, and their results can be joined without order. Sequential calls are required when tool B consumes tool A's output, either call mutates shared state, or the second call must observe a committed first result. Represent every call by its provider-issued id; never use array position as identity.",
    gap: "The model can infer some dependencies from descriptions, but it cannot guarantee execution order. A sentence saying ‘use the customer id from the previous call’ is not a transaction boundary.",
    failures: [
      ["Array-order coupling", "The executor maps result[0] to the first call it expected, but the provider or middleware reordered calls.", "Join results by tool-call id and preserve the id through every adapter."],
      ["Hidden dependency", "`reserve_inventory` and `create_order` run together; the order is created before the reservation commits.", "Expose the dependency as a state transition and execute the second call only after the first result validates."],
      ["Parallel writes", "Two profile updates race and the last write wins even though the model produced both calls intentionally.", "Parallelize reads; serialize writes behind an idempotency key and version check."],
    ],
    provider: "All three can return multiple calls in one model turn. None gives your executor a business-level ordering guarantee. Provider ordering is transport detail, not workflow semantics.",
    note: "A payment reconciliation worker parallelized ‘mark settled’ and ‘send receipt’. Under retry load, receipts were sent for transactions that later failed settlement. Sequential calls added 80 ms and removed the race.",
  },
  {
    id: "03",
    question: "How do I handle tool call failures without breaking the agent loop?",
    bite: "The loop either stops on the first timeout or retries a side effect until the downstream system sees duplicates.",
    pattern: "Return a typed result envelope even on failure: `{ status: 'failed' | 'pending' | 'succeeded', retryable, code, message, data? }`. Give the model enough information to choose a next action, but never expose secrets or raw stack traces. Retry only when the operation is retryable, the call is idempotent, the budget remains, and the failure class is known.",
    gap: "A tool error is not the same as a bad plan. A valid result can still lead to a wrong next action, so execution success must not be your only loop health signal.",
    failures: [
      ["Silence after failure", "The model receives no tool result and answers as if the tool never ran.", "Inject a structured failure result with status, safe reason, and allowed next actions."],
      ["Retrying a side effect", "A timeout after a charge request looks retryable, so the loop charges twice.", "Use idempotency keys and distinguish unknown outcome from confirmed failure."],
      ["Infinite recovery", "The model sees ‘try again’ and repeats the same call until token or cost limits stop it.", "Track attempts by operation and failure class; after the cap, escalate or answer with uncertainty."],
    ],
    provider: "Provider-neutral at the application layer. OpenAI, Anthropic, and Gemini may encode the tool result differently, but your internal failure envelope should be identical before the provider adapter serializes it.",
    note: "A payment API returned ‘pending’ with HTTP 200. The agent schema only had `success: boolean`, so it retried three times. The fix was an explicit outcome enum plus idempotency keys.",
  },
  {
    id: "04",
    question: "How do I control whether the model uses a tool, forces a tool, or avoids tools?",
    bite: "A router forces a tool for every request and the model invents arguments instead of admitting that the user asked for explanation, not execution.",
    pattern: "Use three modes deliberately: `auto` when the model should choose, `required` when at least one tool action is part of the contract, and a named tool only when the application has already established the exact operation. Use `none` for turns that must remain explanatory, confirmation-only, or privacy-safe. Treat tool choice as a policy decision, not a confidence slider.",
    gap: "The application knows the workflow state. The model knows linguistic intent. Forcing one without the other creates a false certainty that appears as a malformed or fabricated argument.",
    failures: [
      ["Forced wrong tool", "The model fills a required `account_id` with a guess because the router forced an account lookup.", "Let the model ask a clarification question or route to `none`."],
      ["Required without confirmation", "A required tool is selected before the user confirms a destructive action.", "Separate planning from execution and require an explicit confirmation state."],
      ["Streaming surprise", "The UI renders partial text while the model later switches into a tool call, leaving two competing answers.", "Treat a tool-call delta as a mode switch and buffer user-visible text until the turn resolves."],
    ],
    provider: "The names and exact request fields vary. The triad maps cleanly only after an adapter normalizes provider-specific controls; do not pass one provider's `tool_choice` object straight into another SDK.",
    note: "A support workflow forced `lookup_subscription` for every billing question. The model fabricated subscription ids for users who only wanted an explanation of a policy. Allowing `none` reduced false lookups more than adding another prompt paragraph.",
  },
  {
    id: "05",
    question: "How do I pass tool results back correctly for different providers?",
    bite: "The tool ran successfully, but the next model turn cannot associate the result with the call that produced it—or the result is so large that reasoning degrades.",
    pattern: "Preserve the provider call id, tool name where required, result status, and a bounded payload. Store the full result outside the prompt and return a compact model-facing projection with identifiers, totals, exceptions, and links to trace data. When multiple calls complete, return one result for each call id in the provider's required message structure; never concatenate them into one unlabeled blob.",
    gap: "Your executor has an object. The provider expects a message or content block with a particular role and id relationship. A semantically correct result in the wrong envelope is still invisible to the model.",
    failures: [
      ["Unattributed result", "The model says it has no result even though the backend returned 200.", "Echo the exact tool-call id and provider-specific result role."],
      ["Full payload echo", "A 14 KB result pushes earlier instructions and evidence out of the useful context window.", "Summarize for the model; retain the full payload in a trace store."],
      ["Mixed result types", "One call returns an object and another returns a string; the adapter serializes both as text and loses fields.", "Use a stable result envelope and explicit content type."],
    ],
    provider: "OpenAI uses tool messages tied to `tool_call_id`; Anthropic uses a `tool_result` content block tied to the tool-use id; Gemini represents the exchange through function-call and function-response parts. Normalize before orchestration.",
    note: "A 14 KB customer profile result caused the model to ignore the first half of the conversation on the next turn. Returning a 420-token projection preserved the decision fields and kept the trace complete.",
  },
  {
    id: "06",
    question: "How do I prevent the model from hallucinating tool arguments?",
    bite: "The arguments pass JSON Schema, look reasonable in logs, and still identify a real person, account, or date that the user never supplied.",
    pattern: "Constrain the space, then validate the meaning. Use enums for finite choices, optional fields with explicit defaults when omission is safe, and descriptions that state provenance rules. Validate syntax, schema, authorization, existence, and cross-field consistency before execution. Dates, identifiers, and nested objects deserve semantic validation because type correctness does not prove that the value exists or belongs to the current user.",
    gap: "The model can produce a valid string that is not a valid identifier in your system. The execution layer must own that distinction.",
    failures: [
      ["Plausible identifier", "A patient id matches the required pattern but belongs to nobody in the authorized tenant.", "Resolve identifiers against an authorized index before execution; reject unknown values."],
      ["Date invention", "‘Next Friday’ becomes a date in the server timezone rather than the user's timezone.", "Normalize timezone and ask for clarification when a relative date is ambiguous."],
      ["Nested object drift", "The model places `currency` inside `amount` because both descriptions mention money.", "Use shallow schemas where possible and validate cross-field shape before calling."],
    ],
    provider: "All providers benefit from the same validation layers. Structured-output support and strictness flags differ, but none eliminates authorization or existence checks.",
    note: "A medical scheduling assistant generated patient ids that matched the format and passed type validation. Existence and tenant checks caught the problem before the scheduling API saw the request.",
  },
  {
    id: "07",
    question: "How do I chain tool calls across multiple turns without context window pollution?",
    bite: "The agent reaches turn eight, still has every raw tool response, and starts repeating earlier reasoning because the context budget is full.",
    pattern: "Treat each turn as an auditable checkpoint. Keep the current objective, verified facts, pending actions, tool ids, failure state, and next allowed transitions. Summarize completed work into a state record; retain raw tool payloads in external trace storage. Prune only after result attribution is captured. In practice, measure the chain rather than choosing a universal depth: quality often degrades before the advertised context limit when large results and repeated instructions compete for attention.",
    gap: "The context window counts messages, tool arguments, tool results, hidden wrappers, and repeated system instructions. ‘The model supports 128K’ is not a chain budget.",
    failures: [
      ["Raw-result accumulation", "Every response is appended verbatim and later turns spend tokens re-reading old payloads.", "Checkpoint verified facts and externalize raw results."],
      ["Broken attribution after pruning", "A result remains but its tool-use id was removed, so the provider rejects the next message.", "Prune complete exchanges, never one half of a tool-use/tool-result pair."],
      ["Reasoning displacement", "The model's earlier plan is truncated before the tool results, causing a repeated or contradictory plan.", "Persist the plan state separately and re-inject only the current checkpoint."],
    ],
    provider: "The growth problem is provider-neutral. Context serialization and token accounting differ, so measure each adapter with the same chain fixture rather than comparing raw message counts.",
    note: "An agentic pipeline hit context limits on turn eight because nobody measured tool-result size. The repair was a checkpoint record plus a trace pointer, not a larger model.",
  },
  {
    id: "08",
    question: "What is different between OpenAI, Anthropic, and Gemini tool calling in practice?",
    bite: "The same adapter works for one provider, then silently drops a result or misreads a malformed call after a provider switch.",
    pattern: "Keep a provider adapter at the boundary. Normalize calls into `{ id, name, arguments, status }`, normalize results into `{ id, status, content }`, and keep provider-specific serialization out of the agent loop. Test successful calls and malformed calls as separate contracts.",
    gap: "The conceptual loop is shared. Message roles, content-part names, and malformed-call behavior are not.",
    failures: [
      ["Role translation omission", "The executor returns a valid object under the wrong role and the provider treats it as user text.", "Use contract tests for every role and content-part mapping."],
      ["No-result call", "A tool emits no body on success and the adapter omits the result message entirely.", "Send an explicit empty success result with the call id."],
      ["Malformed JSON", "The model emits partial arguments and the executor tries to repair them by string concatenation.", "Return a structured parse failure and let the loop decide whether to retry or ask."],
    ],
    provider: "The concrete differences are shown in the comparison table and tester below. Treat them as adapter behavior, not as application logic.",
    note: "The cross-provider bug that lasted longest was not a missing tool. It was an empty successful result that one adapter dropped and another encoded explicitly.",
  },
] as const;

function Field({ children }: { children: React.ReactNode }) { return <span className="tool-ref-code">{children}</span>; }

function ProtocolDiagram() {
  return <figure className="tool-ref-figure"><figcaption>DIAGRAM 1 / TOOL CALLING PROTOCOL AT MESSAGE LEVEL</figcaption><svg viewBox="0 0 920 430" role="img" aria-label="Sequence diagram showing single and parallel tool calls across user, model, and tool execution lanes" className="tool-ref-svg"><defs><marker id="proto-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#475467" /></marker></defs><line x1="160" y1="40" x2="160" y2="390" stroke="#c5ccd5"/><line x1="460" y1="40" x2="460" y2="390" stroke="#c5ccd5"/><line x1="760" y1="40" x2="760" y2="390" stroke="#c5ccd5"/><text x="115" y="24" fontFamily="'DM Mono',monospace" fontSize="14" fill="#111827">USER</text><text x="410" y="24" fontFamily="'DM Mono',monospace" fontSize="14" fill="#111827">MODEL</text><text x="690" y="24" fontFamily="'DM Mono',monospace" fontSize="14" fill="#111827">TOOL EXECUTION</text><text x="24" y="68" fontFamily="'DM Mono',monospace" fontSize="12" fill="#9f3f22">TURN 1 · SINGLE</text><line x1="175" y1="100" x2="430" y2="100" stroke="#475467" strokeWidth="2" markerEnd="url(#proto-arrow)"/><text x="214" y="91" fontFamily="'DM Mono',monospace" fontSize="11" fill="#475467">role: user</text><rect x="300" y="112" width="260" height="56" rx="4" fill="#f7f8fa" stroke="#667085"/><text x="316" y="134" fontFamily="'DM Mono',monospace" fontSize="11" fill="#111827">tool_use · id: call_01</text><text x="316" y="153" fontFamily="'DM Mono',monospace" fontSize="10" fill="#475467">name + arguments · no final text</text><line x1="490" y1="180" x2="735" y2="180" stroke="#475467" strokeWidth="2" markerEnd="url(#proto-arrow)"/><text x="550" y="171" fontFamily="'DM Mono',monospace" fontSize="11" fill="#475467">execute(call_01)</text><text x="24" y="232" fontFamily="'DM Mono',monospace" fontSize="12" fill="#9f3f22">TURN 2 · RESULT</text><rect x="570" y="250" width="260" height="56" rx="4" fill="#f2fbf8" stroke="#4a9e8a"/><text x="586" y="272" fontFamily="'DM Mono',monospace" fontSize="11" fill="#111827">tool_result · id: call_01</text><text x="586" y="291" fontFamily="'DM Mono',monospace" fontSize="10" fill="#475467">status + bounded content</text><line x1="735" y1="318" x2="490" y2="318" stroke="#475467" strokeWidth="2" markerEnd="url(#proto-arrow)"/><line x1="430" y1="180" x2="570" y2="250" stroke="#c96442" strokeDasharray="4 4"/><text x="475" y="226" fontFamily="'DM Mono',monospace" fontSize="10" fill="#9f3f22">same id</text><line x1="430" y1="350" x2="175" y2="350" stroke="#475467" strokeWidth="2" markerEnd="url(#proto-arrow)"/><text x="235" y="341" fontFamily="'DM Mono',monospace" fontSize="11" fill="#475467">final text response</text><text x="24" y="397" fontFamily="'DM Mono',monospace" fontSize="12" fill="#9f3f22">PARALLEL</text><rect x="300" y="365" width="180" height="42" rx="4" fill="#fff8f5" stroke="#c96442"/><text x="316" y="391" fontFamily="'DM Mono',monospace" fontSize="10" fill="#111827">call_02 + call_03</text><rect x="570" y="365" width="260" height="42" rx="4" fill="#f2fbf8" stroke="#4a9e8a"/><text x="586" y="391" fontFamily="'DM Mono',monospace" fontSize="10" fill="#111827">two results, matched by id</text></svg><small className="tool-ref-caption">The model's tool-use turn is not a user-visible answer. The result must preserve the id before the model can continue.</small></figure>;
}

function DefinitionDiagram() {
  return <figure className="tool-ref-figure"><figcaption>DIAGRAM 2 / TOOL DEFINITION ANATOMY</figcaption><svg viewBox="0 0 920 400" role="img" aria-label="Annotated tool definition showing description, parameters, required fields, and enum behavior" className="tool-ref-svg"><defs><marker id="def-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#9f3f22" /></marker></defs><rect x="28" y="28" width="420" height="330" fill="#f7f8fa" stroke="#667085"/><text x="52" y="58" fontFamily="'DM Mono',monospace" fontSize="13" fill="#111827">tool: schedule_appointment</text><line x1="52" y1="72" x2="422" y2="72" stroke="#c5ccd5"/><text x="52" y="101" fontFamily="'DM Mono',monospace" fontSize="12" fill="#9f3f22">description</text><text x="52" y="124" fontFamily="'DM Mono',monospace" fontSize="10" fill="#111827">Use when the user asks to book or move</text><text x="52" y="141" fontFamily="'DM Mono',monospace" fontSize="10" fill="#111827">an appointment. Do not use for policy questions.</text><rect x="45" y="84" width="382" height="70" fill="none" stroke="#c96442"/><text x="52" y="184" fontFamily="'DM Mono',monospace" fontSize="12" fill="#9f3f22">parameters.properties</text><text x="70" y="211" fontFamily="'DM Mono',monospace" fontSize="11" fill="#111827">date · string · YYYY-MM-DD</text><text x="70" y="238" fontFamily="'DM Mono',monospace" fontSize="11" fill="#111827">timezone · enum · [user, UTC]</text><text x="70" y="265" fontFamily="'DM Mono',monospace" fontSize="11" fill="#111827">duration · integer · default 30</text><text x="52" y="310" fontFamily="'DM Mono',monospace" fontSize="12" fill="#9f3f22">required: [date]</text><text x="52" y="334" fontFamily="'DM Mono',monospace" fontSize="10" fill="#475467">only values the user must supply</text><line x1="450" y1="118" x2="515" y2="118" stroke="#9f3f22" markerEnd="url(#def-arrow)"/><line x1="450" y1="225" x2="515" y2="225" stroke="#9f3f22" markerEnd="url(#def-arrow)"/><line x1="450" y1="310" x2="515" y2="310" stroke="#9f3f22" markerEnd="url(#def-arrow)"/><text x="540" y="104" fontFamily="'DM Sans',sans-serif" fontSize="14" fill="#111827" fontWeight="700">Primary routing signal</text><text x="540" y="126" fontFamily="'DM Sans',sans-serif" fontSize="12" fill="#475467">Tell the model when to use the tool and when not to.</text><text x="540" y="211" fontFamily="'DM Sans',sans-serif" fontSize="14" fill="#111827" fontWeight="700">Argument mapping surface</text><text x="540" y="233" fontFamily="'DM Sans',sans-serif" fontSize="12" fill="#475467">Descriptions map user language to values. Write for inference.</text><text x="540" y="296" fontFamily="'DM Sans',sans-serif" fontSize="14" fill="#111827" fontWeight="700">The hallucination boundary</text><text x="540" y="318" fontFamily="'DM Sans',sans-serif" fontSize="12" fill="#475467">Required fields without user evidence invite invention.</text></svg></figure>;
}

function ContextGrowthDiagram() {
  const bars = [120, 210, 300, 400, 520, 650, 790, 930];
  return <figure className="tool-ref-figure"><figcaption>DIAGRAM 3 / TOOL CHAIN CONTEXT GROWTH</figcaption><svg viewBox="0 0 920 400" role="img" aria-label="Stacked bars showing context growth over eight tool-calling turns" className="tool-ref-svg"><line x1="80" y1="330" x2="880" y2="330" stroke="#667085"/><line x1="80" y1="40" x2="80" y2="330" stroke="#667085"/><line x1="80" y1="155" x2="880" y2="155" stroke="#c96442" strokeDasharray="6 5"/><line x1="80" y1="72" x2="880" y2="72" stroke="#9f3f22" strokeDasharray="6 5"/><text x="650" y="148" fontFamily="'DM Mono',monospace" fontSize="11" fill="#9f3f22">typical 8K limit</text><text x="620" y="66" fontFamily="'DM Mono',monospace" fontSize="11" fill="#9f3f22">128K limit still reachable</text>{bars.map((height, i) => { const x=105+i*94; const system=18, history=Math.round(height*.35), calls=Math.round(height*.2), results=height-system-history-calls; return <g key={i}><rect x={x} y={330-height} width="54" height={system} fill="#667085"/><rect x={x} y={330-height+system} width="54" height={history} fill="#0052ff"/><rect x={x} y={330-height+system+history} width="54" height={calls} fill="#c96442"/><rect x={x} y={330-results} width="54" height={results} fill="#4a9e8a"/><text x={x+17} y="350" fontFamily="'DM Mono',monospace" fontSize="11" fill="#111827">{i+1}</text></g>})}<text x="22" y="38" fontFamily="'DM Mono',monospace" fontSize="11" fill="#111827">TOKENS</text><text x="760" y="382" fontFamily="'DM Mono',monospace" fontSize="11" fill="#111827">TURN</text><text x="100" y="25" fontFamily="'DM Mono',monospace" fontSize="10" fill="#475467">system · history · tool calls · tool results</text><text x="525" y="220" fontFamily="'DM Sans',sans-serif" fontSize="12" fill="#9f3f22">prune here: preserve checkpoint, externalize raw results</text></svg></figure>;
}

function Entry({ entry }: { entry: typeof entries[number] }) {
  return <section id={`note-section-${Number(entry.id)}`} className="tool-ref-entry"><header><span className="tool-ref-number">{entry.id}</span><h2>{entry.question}</h2><p className="tool-ref-bite">WHEN THIS BITES YOU · {entry.bite}</p></header><div className="tool-ref-grid"><div><h3>THE PATTERN</h3><p>{entry.pattern}</p><p>What you wrote vs what the model sees: {entry.gap}</p></div><aside className="tool-ref-aside"><h3>PROVIDER DELTA</h3><p>{entry.provider}</p></aside></div><div className="tool-ref-failures"><h3>FAILURE MODES</h3>{entry.failures.map(([title, symptom, fix]) => <details key={title}><summary>{title}</summary><p><strong>Symptom:</strong> {symptom}</p><p><strong>Fix:</strong> {fix}</p></details>)}</div><div className="tool-ref-production"><span>PRODUCTION NOTE</span><p>{entry.note}</p></div></section>;
}

function DefinitionBuilder() {
  const fixed = `{"name":"schedule_appointment","description":"Use when the user asks to book or move an appointment. Do not use for policy questions.","parameters":{"type":"object","properties":{"date":{"type":"string","description":"Appointment date in YYYY-MM-DD. Do not infer if ambiguous."},"timezone":{"type":"string","enum":["user","UTC"]},"duration":{"type":"integer","default":30}},"required":["date"]}}`;
  const [value, setValue] = useState('{"name":"schedule_appointment","description":"An appointment is scheduled.","parameters":{"type":"object","properties":{"date":{"type":"string"},"timezone":{"type":"string","enum":["UTC"]},"duration":{"type":"integer"}},"required":["date","timezone","duration"]}}');
  const problems = useMemo(() => [value.includes("An appointment is scheduled") || !value.toLowerCase().includes("do not use"), !value.includes("user") || !value.includes("UTC") || !value.includes("YYYY-MM-DD"), value.includes('"required":["date","timezone","duration"]')], [value]);
  const score = problems.every(Boolean) ? "UNRELIABLE IN PRODUCTION" : problems.filter(Boolean).length === 2 ? "WORKS IN TESTING" : problems.some(Boolean) ? "PRODUCTION GRADE" : "WELL-SPECIFIED";
  return <section className="tool-ref-widget" aria-labelledby="definition-builder-title"><h3 id="definition-builder-title">INTERACTIVE / TOOL DEFINITION BUILDER</h3><div className="tool-ref-builder-grid"><label><span>Your definition</span><textarea value={value} onChange={e=>setValue(e.target.value)} aria-label="Tool definition JSON" /></label><div><span className="tool-ref-widget-label">LIVE CRITIQUE · {score}</span>{["Description must state when to use and not use the tool.","Enum must include values present in production data.","Only user-supplied values belong in required; duration and timezone have defaults."].map((text,i)=><p key={text} className={problems[i]?"is-open":"is-fixed"}>{problems[i]?"OPEN · ":"RESOLVED · "}{text}</p>)}<button type="button" onClick={()=>setValue(fixed)}>Show me the fixed version</button></div></div></section>;
}

const providerRows = [
  ["Normal successful call", "tool call + tool message with tool_call_id", "tool_use block + tool_result block with same id", "functionCall part + functionResponse part with same name"],
  ["Missing required argument", "validate before execution; ask or retry", "input schema failure; return a tool_result error", "function call may be incomplete; validate before response"],
  ["Malformed JSON", "adapter returns parse failure", "tool input must be parsed before tool_result", "function args are a structured part; reject malformed content"],
];

function ProviderTester() {
  const scenarios = ["normal successful tool call", "missing required argument", "parallel tool calls with dependency", "tool call that times out", "model produces malformed JSON"];
  const [scenario, setScenario] = useState(scenarios[0]);
  return <section className="tool-ref-widget" aria-labelledby="provider-tester-title"><h3 id="provider-tester-title">INTERACTIVE / PROVIDER BEHAVIOR TESTER</h3><label className="tool-ref-select">Scenario<select value={scenario} onChange={e=>setScenario(e.target.value)}>{scenarios.map(x=><option key={x}>{x}</option>)}</select></label><div className="tool-ref-provider-grid">{(["OpenAI","Anthropic","Gemini"] as Provider[]).map((provider, index)=><article key={provider}><h4>{provider}</h4><pre>{scenario === scenarios[0] ? providerRows[0][index+1] : scenario === scenarios[1] ? providerRows[1][index+1] : scenario === scenarios[4] ? providerRows[2][index+1] : "Normalize the call, preserve the id, and return an explicit status before the next turn."}</pre><p>HANDLING · Adapter-specific serialization; application-level retry and authorization remain shared.</p></article>)}</div></section>;
}

const symptoms = ["model keeps calling the same tool repeatedly", "tool arguments are plausible but wrong", "model ignores tool results and answers from memory", "tool call produces valid JSON but execution fails silently", "agent loop never terminates"];
const diagnoses = [
  ["Retry state is not visible to the model or executor.", "Repeated identical name + arguments with no new evidence.", "Add attempt budget and idempotency at schema/execution; return a terminal status in the prompt."],
  ["Schema validation passed but semantic validation did not run.", "Valid JSON, valid types, unknown id or conflicting fields.", "Resolve existence and authorization at execution; describe provenance constraints in the prompt."],
  ["The result was not tied to the call id or was truncated by context pressure.", "The next assistant message omits the tool id or repeats pre-tool claims.", "Preserve attribution and checkpoint the result; prompt with only verified facts."],
  ["HTTP success was treated as business success.", "200 response with missing status, empty body, or invalid domain state.", "Use typed result envelopes and domain validators before returning success."],
  ["No terminal state exists for repeated failures or ambiguous outcomes.", "Same tool-call signature across turns with growing token count.", "Add loop guards, max attempts, and an escalation result."],
];
function FailureDiagnostic() { const [index,setIndex]=useState(0); const d=diagnoses[index]; return <section className="tool-ref-widget" aria-labelledby="failure-diagnostic-title"><h3 id="failure-diagnostic-title">INTERACTIVE / FAILURE MODE DIAGNOSTIC</h3><div className="tool-ref-diagnostic-list">{symptoms.map((s,i)=><button type="button" className={i===index?"is-selected":""} aria-pressed={i===index} onClick={()=>setIndex(i)} key={s}>{s}</button>)}</div><div className="tool-ref-diagnosis" aria-live="polite"><p><strong>ROOT CAUSE</strong>{d[0]}</p><p><strong>CONFIRMING LOG</strong>{d[1]}</p><p><strong>FIX</strong>{d[2]}</p><span>FREQUENCY · {index === 2 ? "COMMON" : index === 4 ? "HIGH" : "OFTEN MISSED"}</span></div></section>; }

export default function ToolCallingReference() {
  return <div className="tool-ref"><p className="tool-ref-lead">The implementation is not the hard part. The hard part is preserving intent, identity, authority, and useful failure information while a probabilistic caller crosses a deterministic boundary.</p><ProtocolDiagram /><p className="tool-ref-transition">Most tool-calling documentation begins with a conceptual loop. Production incidents begin with a message that had the right shape but the wrong meaning. Start by making the protocol mechanically legible, then use the entries as decision records.</p><Entry entry={entries[0]} /><DefinitionDiagram /><DefinitionBuilder /><p className="tool-ref-transition">Parallelism looks like a performance feature until a tool has state. Then it becomes an ordering question. The provider can tell you which calls exist; it cannot know which writes your business process must serialize.</p><Entry entry={entries[1]} /><Entry entry={entries[2]} /><FailureDiagnostic /><p className="tool-ref-transition">Argument hallucination is structurally different from a hallucinated sentence. A sentence can be reviewed for plausibility. An argument can be plausible enough to pass a type checker and still point at the wrong person, account, date, or resource.</p><Entry entry={entries[3]} /><Entry entry={entries[4]} /><Entry entry={entries[5]} /><p className="tool-ref-transition">A context window is not a memory model. It is a bounded serialization budget shared by instructions, history, calls, results, wrappers, and the next decision. Measure the conversation you actually send.</p><ContextGrowthDiagram /><Entry entry={entries[6]} /><Entry entry={entries[7]} /><div className="tool-ref-compare"><h3>PROVIDER COMPARISON · THE THREE BREAKING DIFFERENCES</h3><table><thead><tr><th>Difference</th><th>OpenAI</th><th>Anthropic</th><th>Gemini</th></tr></thead><tbody>{providerRows.map(row=><tr key={row[0]}>{row.map(cell=><td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div><ProviderTester /></div>;
}
