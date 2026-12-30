// Running totals in Upstash Redis. Nothing about the visitor is stored. The
// "portfolio:" prefix on each key keeps it apart from the other site that
// shares this database.
export async function counter(command: "GET" | "INCR", key: `portfolio:${string}`) {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
      body: JSON.stringify([command, key]),
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!response.ok) return null;
    return Number(((await response.json()) as { result: unknown }).result ?? 0);
  } catch {
    return null;
  }
}

// only this site's own pages may add to a number
export function fromThisSite(request: Request) {
  const origin = request.headers.get("origin");
  return !!origin && URL.canParse(origin) && new URL(origin).host === request.headers.get("host");
}
