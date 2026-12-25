/** Typed, data-first contract for every Notes article. */
export type ArticleVariant = "reliability" | "production" | "security" | "architecture" | "systems" | "custom";

export type Dataset =
  | { kind: "scalar"; id: string; value: number | string; unit?: string }
  | { kind: "rows"; id: string; columns: readonly string[]; rows: readonly (readonly string[])[] }
  | { kind: "series"; id: string; xLabel: string; yLabel: string; series: readonly { name: string; points: readonly (readonly [number, number])[] }[] };

export type FigureId = "metrics-triad" | "root-cause-flow" | "pipeline-failure-zones" | "fine-tuning-decision-tree" | "qlora-anatomy" | "evaluation-coverage-map" | "training-curves" | "f1-results" | "cost-quality-frontier";
export type WidgetId = "claim-audit" | "decision-evidence" | "qlora-config" | "release-gate-simulator" | "expandable-table";

export type ArticleBlock =
  | { type: "prose"; body: string }
  | { type: "key-takeaway" | "note" | "pull-quote"; body: string }
  | { type: "engineering-example"; industry: string; body: string }
  | { type: "decision-record" | "retrospective-record"; label: string; body: string; unknownAtDecisionTime: string }
  | { type: "hypotheses"; items: readonly string[]; wrong: string }
  | { type: "figure"; figure: FigureId; title: string; caption: string; alt: string; dataset?: string }
  | { type: "table"; id: string; caption: string; columns: readonly string[]; rows: readonly (readonly string[])[]; expandable?: boolean }
  | { type: "results-table"; dataset: string; caption: string; regression?: string }
  | { type: "gate-bars"; dataset: string }
  | { type: "checklist"; items: readonly { label: string; description: string }[] }
  | { type: "interactive"; widget: WidgetId; config: Record<string, unknown>; fallback: string };

export type ArticleSection = { id: string; number: number; tocLabel: string; title: string; tagline?: string; blocks: readonly ArticleBlock[] };
export type ArticleDefinition = { slug: string; title: string; variant: ArticleVariant; eyebrow: string; publishedAt: string; updatedAt: string; readTimeMinutes: number; deck: string; trustNote: string; datasets: readonly Dataset[]; sections: readonly ArticleSection[] };

export type WidgetDefinition = { id: WidgetId; title: string; lazy: boolean; defaultConfig: Record<string, unknown>; validate(config: Record<string, unknown>): string[]; accessibility: string; staticFallback: string; testId: string };

export const widgetRegistry: Record<WidgetId, WidgetDefinition> = {
  "claim-audit": { id: "claim-audit", title: "Run Claim Audit", lazy: true, defaultConfig: { supported: 4, total: 7 }, validate: config => { const total = Number(config.total), supported = Number(config.supported); return Number.isInteger(total) && total > 0 && supported >= 0 && supported <= total ? [] : ["supported must be between zero and total"]; }, accessibility: "Live progress plus a semantic result table.", staticFallback: "The seven claims and measured statuses are server-rendered.", testId: "widget-claim-audit" },
  "decision-evidence": { id: "decision-evidence", title: "Decision evidence", lazy: true, defaultConfig: {}, validate: () => [], accessibility: "Tablist with keyboard focus and live Yes/No response.", staticFallback: "All evidence logs and outcomes render as text.", testId: "widget-decision-evidence" },
  "qlora-config": { id: "qlora-config", title: "Live QLoRA configuration", lazy: true, defaultConfig: { rank: 16, alpha: 32, learningRate: 0.00016, batchSize: 16 }, validate: config => { const rank = Number(config.rank), alpha = Number(config.alpha), lr = Number(config.learningRate), batch = Number(config.batchSize); return rank >= 4 && rank <= 64 && alpha >= 8 && alpha <= 128 && lr >= 1e-5 && lr <= 1e-3 && batch >= 4 && batch <= 32 ? [] : ["configuration is outside documented ranges"]; }, accessibility: "Every slider has a label, value, min/max and live output summary.", staticFallback: "The production configuration and formula remain visible without JavaScript.", testId: "widget-qlora-config" },
  "release-gate-simulator": { id: "release-gate-simulator", title: "Release evaluation", lazy: true, defaultConfig: { category: "Cross-border disclosures", delta: -0.07, threshold: -0.03 }, validate: () => [], accessibility: "Live gate result plus pressed SHOW/HIDE controls.", staticFallback: "Expected, actual, delta and threshold render in the static card.", testId: "widget-release-gate" },
  "expandable-table": { id: "expandable-table", title: "Comparison table", lazy: false, defaultConfig: {}, validate: () => [], accessibility: "Rows expose aria-expanded and keyboard-operable details.", staticFallback: "Production examples are present in server-rendered details.", testId: "widget-expandable-table" },
};

export const articleTemplateTokens = { stylesheet: "app/notes-articles.css", bodyFont: "Georgia, 'Times New Roman', serif", headingFont: "Inter, Arial, sans-serif", metadataFont: "'DM Mono', 'SFMono-Regular', monospace", accent: "#C96442", link: "#0052FF" } as const;

export function resolveTokens(input: string, datasets: readonly Dataset[]): string {
  return input.replace(/\{dataset:([^}]+)\}/g, (_, id: string) => { const dataset = datasets.find(item => item.id === id); return dataset?.kind === "scalar" ? `${dataset.value}${dataset.unit ? ` ${dataset.unit}` : ""}` : `{dataset:${id}}`; });
}
