// Keeps the free model quota from being used up. Counts live in memory, so each
// server copy has its own; a firewall rule on the host is the hard limit.
const VISITOR_CAP = Number(process.env.REDDY_VISITOR_CAP) || 40;
const SITE_CAP = Number(process.env.REDDY_SITE_CAP) || 500;
const CACHE_SIZE = 200;
const CACHE_MS = 60 * 60 * 1000;

let day = "";
let total = 0;
const visitors = new Map<string, number>();
const cache = new Map<string, { at: number; value: unknown }>();

/** True, and counted, while this visitor and the site are under today's caps. */
export function takeModelCall(visitor: string) {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    total = 0;
    visitors.clear();
  }
  const used = visitors.get(visitor) ?? 0;
  if (total >= SITE_CAP || used >= VISITOR_CAP) return false;
  visitors.set(visitor, used + 1);
  total += 1;
  return true;
}

const keyFor = (question: string) => question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function remembered<T>(question: string): T | undefined {
  const hit = cache.get(keyFor(question));
  return hit && Date.now() - hit.at < CACHE_MS ? (hit.value as T) : undefined;
}

export function remember(question: string, value: unknown) {
  if (cache.size >= CACHE_SIZE) cache.delete(cache.keys().next().value as string);
  cache.set(keyFor(question), { at: Date.now(), value });
}
