import { counter, fromThisSite } from "@/lib/counter";

// Résumé downloads, one total. It is not shown on the site: the number is read
// from the database, under the key portfolio:resume.
export async function POST(request: Request) {
  if (!fromThisSite(request)) return new Response(null, { status: 403 });
  await counter("INCR", "portfolio:resume");
  return new Response(null, { status: 204 });
}
