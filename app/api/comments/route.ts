import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { articleComments, siteEvents } from "@/db/schema";
import { fieldNotes } from "@/lib/portfolio";
import { isSameOrigin, requireSiteOwner, requestClientKey } from "@/app/chatgpt-auth";
import { recordError } from "@/lib/ops";

const commentWriteBuckets = new Map<string, { count: number; resetAt: number }>();

const validSlug = (slug: string | null) => Boolean(slug && fieldNotes.some((note) => note.slug === slug));

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!validSlug(slug)) return Response.json({ error: "Unknown article" }, { status: 404 });
  try {
    const rows = await getDb().select().from(articleComments).where(eq(articleComments.articleSlug, slug!)).orderBy(asc(articleComments.createdAt), asc(articleComments.id));
    return Response.json({ comments: rows }, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ comments: [] }, { status: 503 }); }
}

export async function POST(request: Request) {
  try {
    const now = Date.now();
    const key = requestClientKey(request);
    if (commentWriteBuckets.size > 5000) for (const [bucketKey, bucket] of commentWriteBuckets) if (bucket.resetAt <= now) commentWriteBuckets.delete(bucketKey);
    const current = commentWriteBuckets.get(key);
    if (!current || current.resetAt <= now) commentWriteBuckets.set(key, { count: 1, resetAt: now + 60 * 60 * 1000 });
    else if (current.count >= 10) return Response.json({ error: "Too many comments from this connection. Try again later." }, { status: 429, headers: { "Retry-After": String(Math.ceil((current.resetAt - now) / 1000)), "Cache-Control": "no-store" } });
    else current.count += 1;
    if (Number(request.headers.get("content-length") || 0) > 12000) return Response.json({ error: "Comment is too large." }, { status: 413 });
    if (request.headers.get("content-type")?.toLowerCase().split(";")[0] !== "application/json") return Response.json({ error: "Invalid comment request." }, { status: 415 });
    const body = await request.json() as { slug?: string; name?: string; email?: string; comment?: string; parentId?: number; website?: string };
    if (body.website) return Response.json({ ok: true });
    const slug = body.slug?.trim() ?? "";
    const name = body.name?.trim() ?? "";
    const comment = body.comment?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    if (!validSlug(slug) || name.length < 2 || name.length > 80 || comment.length < 2 || comment.length > 4000) return Response.json({ error: "Please provide a valid name and comment." }, { status: 400 });
    if (email && (email.length > 160 || !/^\S+@\S+\.\S+$/.test(email))) return Response.json({ error: "Please provide a valid email or leave it blank." }, { status: 400 });
    const db = getDb();
    let parentId: number | null = null;
    if (Number.isInteger(body.parentId)) {
      const [parent] = await db.select({ id: articleComments.id }).from(articleComments).where(and(eq(articleComments.id, body.parentId!), eq(articleComments.articleSlug, slug))).limit(1);
      if (!parent) return Response.json({ error: "Reply target not found." }, { status: 400 });
      parentId = parent.id;
    }
    const [created] = await db.insert(articleComments).values({ articleSlug: slug, authorName: name, authorEmail: email || null, body: comment, parentId }).returning();
    return Response.json({ comment: created }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { await recordError("/api/comments", error); return Response.json({ error: "Comments are temporarily unavailable." }, { status: 503 }); }
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/analytics");
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "Invalid comment" }, { status: 400 });
  try { const db = getDb(); await db.delete(articleComments).where(eq(articleComments.id, id)); await db.insert(siteEvents).values({ name: "admin_comment_delete", path: "/admin/comments", label: String(id) }).catch(() => undefined); return Response.json({ ok: true }); }
  catch { return Response.json({ error: "Unable to delete comment" }, { status: 503 }); }
}
