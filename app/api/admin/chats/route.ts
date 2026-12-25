import { env } from "cloudflare:workers";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { chatAttachments, chatMessages, chatReports } from "@/db/schema";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  await requireSiteOwner("/admin/chats");
  const reports = await getDb().select().from(chatReports).where(eq(chatReports.status, "open")).orderBy(desc(chatReports.createdAt)).limit(100);
  return Response.json({ reports }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/chats");
  const body = await request.json().catch(() => ({})) as { id?: string; status?: string; messageId?: string };
  if (!body.id || !["resolved", "dismissed"].includes(body.status || "")) return Response.json({ error: "Invalid moderation update." }, { status: 400 });
  if (body.status === "resolved" && body.messageId) {
    const db = getDb();
    const row = await db.select({ objectKey: chatAttachments.objectKey }).from(chatAttachments).where(eq(chatAttachments.messageId, body.messageId));
    const bucket = (env as unknown as { BUCKET?: R2Bucket }).BUCKET;
    if (bucket) await Promise.all(row.map((file) => bucket.delete(file.objectKey)));
    await db.delete(chatAttachments).where(eq(chatAttachments.messageId, body.messageId));
    await db.update(chatMessages).set({ body: null, deletedAt: new Date().toISOString() }).where(eq(chatMessages.id, body.messageId));
  }
  await getDb().update(chatReports).set({ status: body.status }).where(eq(chatReports.id, body.id));
  return Response.json({ ok: true });
}
