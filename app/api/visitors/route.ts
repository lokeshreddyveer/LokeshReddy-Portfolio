import { counter, fromThisSite } from "@/lib/counter";

// the number behind "Visitor count" in the footer
async function answer(command: "GET" | "INCR") {
  const count = await counter(command, "portfolio:pages");
  return Response.json({ count }, { headers: { "cache-control": "no-store" } });
}

export async function GET() {
  return answer("GET");
}

export async function POST(request: Request) {
  if (!fromThisSite(request)) return new Response(null, { status: 403 });
  return answer("INCR");
}
