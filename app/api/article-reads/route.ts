import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { articleReads } from "@/db/schema";
import { fieldNotes } from "@/lib/portfolio";
import { recordError } from "@/lib/ops";

function validSlug(value: string | null) {
  return Boolean(value && fieldNotes.some((note) => note.slug === value));
}

export async function POST(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!validSlug(slug)) return Response.json({ error: "Unknown article" }, { status: 404 });

  try {
    const db = getDb();
    await db.insert(articleReads).values({ slug: slug!, count: 1 }).onConflictDoUpdate({
      target: articleReads.slug,
      set: { count: sql`${articleReads.count} + 1`, updatedAt: sql`CURRENT_TIMESTAMP` },
    });
    const [row] = await db.select({ count: articleReads.count }).from(articleReads).where(eq(articleReads.slug, slug!));
    const headers = new Headers({ "Cache-Control": "no-store" });
    return Response.json({ count: row?.count ?? 1 }, { headers });
  } catch (error) {
    await recordError("/api/article-reads", error);
    return Response.json({ error: "Reader count unavailable" }, { status: 503 });
  }
}

export async function GET() {
  try {
    const db = getDb();
    const rows = await db.select({ slug: articleReads.slug, count: articleReads.count }).from(articleReads);
    const counts = Object.fromEntries(rows.map((row) => [row.slug, row.count]));
    return Response.json({ counts }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ counts: {} }, { headers: { "Cache-Control": "no-store" } });
  }
}
