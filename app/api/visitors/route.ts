// The number behind "Visitor count" in the footer: one total in Upstash Redis.
// Nothing about the visitor is stored. The "portfolio:" prefix keeps the key
// apart from the other site that shares this database.
const TOTAL = "portfolio:pages";

async function redis(command: "GET" | "INCR") {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  const response = await fetch(url, {
    method: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify([command, TOTAL]),
    signal: AbortSignal.timeout(3000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`redis ${response.status}`);
  return Number(((await response.json()) as { result: unknown }).result ?? 0);
}

async function answer(command: "GET" | "INCR") {
  const count = await redis(command).catch(() => null);
  return Response.json({ count }, { headers: { "cache-control": "no-store" } });
}

export async function GET() {
  return answer("GET");
}

// only this site's own pages may add to the number
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return new Response(null, { status: 403 });
  return answer("INCR");
}
