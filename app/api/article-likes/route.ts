import { and, count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { articleLikeEvents } from "@/db/schema";
import { fieldNotes } from "@/lib/portfolio";

const validSlug = (slug: string | null) => Boolean(slug && fieldNotes.some((note) => note.slug === slug));

function visitorToken(request: Request) {
  const match = request.headers.get("cookie")?.match(/(?:^|;\s*)lr_like_token=([^;]+)/);
  return match?.[1] || crypto.randomUUID();
}

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!validSlug(slug)) return Response.json({ error: "Unknown article" }, { status: 404 });
  try {
    const token = visitorToken(request);
    const db = getDb();
    const [total, own] = await Promise.all([
      db.select({ value: count() }).from(articleLikeEvents).where(eq(articleLikeEvents.articleSlug, slug!)),
      db.select({ id: articleLikeEvents.id }).from(articleLikeEvents).where(and(eq(articleLikeEvents.articleSlug, slug!), eq(articleLikeEvents.visitorToken, token), sql`datetime(${articleLikeEvents.createdAt}) > datetime('now','-1 hour')`)).limit(1),
    ]);
    const response = Response.json({ count: Number(total[0]?.value ?? 0), liked: own.length > 0 }, { headers: { "Cache-Control": "no-store" } });
    if (!request.headers.get("cookie")?.includes("lr_like_token=")) response.headers.append("Set-Cookie", `lr_like_token=${token}; Path=/; Max-Age=31536000; SameSite=Lax; Secure; HttpOnly`);
    return response;
  } catch { return Response.json({ count: 0, liked: false }, { status: 503 }); }
}

export async function POST(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!validSlug(slug)) return Response.json({ error: "Unknown article" }, { status: 404 });
  try {
    const token = visitorToken(request);
    const db = getDb();
    const [recent] = await db.select({ id: articleLikeEvents.id }).from(articleLikeEvents).where(and(eq(articleLikeEvents.articleSlug, slug!), eq(articleLikeEvents.visitorToken, token), sql`datetime(${articleLikeEvents.createdAt}) > datetime('now','-1 hour')`)).limit(1);
    if (!recent) await db.insert(articleLikeEvents).values({ articleSlug: slug!, visitorToken: token });
    const [total] = await db.select({ value: count() }).from(articleLikeEvents).where(eq(articleLikeEvents.articleSlug, slug!));
    const response = Response.json({ count: Number(total?.value ?? 0), liked: true, accepted: !recent }, { headers: { "Cache-Control": "no-store" } });
    if (!request.headers.get("cookie")?.includes("lr_like_token=")) response.headers.append("Set-Cookie", `lr_like_token=${token}; Path=/; Max-Age=31536000; SameSite=Lax; Secure; HttpOnly`);
    return response;
  } catch { return Response.json({ error: "Like unavailable" }, { status: 503 }); }
}
