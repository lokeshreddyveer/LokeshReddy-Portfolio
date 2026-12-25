export function trackEvent(name: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  const gtag = (window as Window & { gtag?: (command: string, name: string, params: Record<string, unknown>) => void }).gtag;
  if (gtag) gtag("event", name, { event_category: "portfolio", ...params });
  const label = typeof params.label === "string" ? params.label : name === "article_share" ? window.location.pathname : undefined;
  const eventLabel = name === "reddy_answer" && typeof params.latencyMs === "number" ? `${label ?? "unknown"}|${Math.round(params.latencyMs)}` : label;
  const body = { name, path: window.location.pathname, label: eventLabel, demo: typeof params.demo === "string" ? params.demo : undefined, mode: typeof params.mode === "string" ? params.mode : undefined, score: typeof params.score === "number" ? params.score : undefined, latencyMs: typeof params.latencyMs === "number" ? params.latencyMs : undefined };
  void fetch("/api/site-events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
}
