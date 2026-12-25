import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { articleComments, articleLikeEvents, articleReads, siteEvents } from "@/db/schema";
import { fieldNotes } from "@/lib/portfolio";

export async function GET() {
  try {
    const db = getDb();
    const [reads, comments, likes, shares] = await Promise.all([
      db.select({ slug: articleReads.slug, count: articleReads.count }).from(articleReads),
      db.select({ slug: articleComments.articleSlug, count: sql<number>`count(*)` }).from(articleComments).groupBy(articleComments.articleSlug),
      db.select({ slug: articleLikeEvents.articleSlug, count: sql<number>`count(*)` }).from(articleLikeEvents).groupBy(articleLikeEvents.articleSlug),
      db.select({ label: siteEvents.label, count: sql<number>`count(*)` }).from(siteEvents).where(eq(siteEvents.name, "article_share")).groupBy(siteEvents.label),
    ]);
    const readMap = new Map(reads.map((row) => [row.slug, Number(row.count)]));
    const commentMap = new Map(comments.map((row) => [row.slug, Number(row.count)]));
    const likeMap = new Map(likes.map((row) => [row.slug, Number(row.count)]));
    const shareMap = new Map(shares.filter((row) => row.label).map((row) => [row.label!, Number(row.count)]));
    const ranked = fieldNotes.map((note) => {
      const readers = readMap.get(note.slug) ?? 0;
      const commentCount = commentMap.get(note.slug) ?? 0;
      const shareCount = shareMap.get(note.title) ?? 0;
      const likeCount = likeMap.get(note.slug) ?? 0;
      return { slug: note.slug, score: readers + likeCount * 4 + commentCount * 3 + shareCount * 2 };
    }).sort((a, b) => b.score - a.score);
    return Response.json({ ranked, likes: Object.fromEntries(likeMap) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ranked: fieldNotes.map((note) => ({ slug: note.slug, score: 0 })) }, { headers: { "Cache-Control": "no-store" } });
  }
}
