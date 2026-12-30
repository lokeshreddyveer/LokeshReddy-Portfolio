export function trackEvent(name: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  const gtag = (window as Window & { gtag?: (command: string, name: string, params: Record<string, unknown>) => void }).gtag;
  if (gtag) gtag("event", name, { event_category: "portfolio", ...params });
}
