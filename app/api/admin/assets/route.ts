import { env } from "cloudflare:workers";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { managedAssets } from "@/db/schema";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";

const MAX_BYTES = 10 * 1024 * 1024;
const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp", "application/pdf"]);

export async function GET(request: Request) {
  await requireSiteOwner("/admin/cloud");
  const requestedKey = new URL(request.url).searchParams.get("key");
  if (requestedKey) {
    if (!env.BUCKET || !requestedKey.startsWith("admin/")) return Response.json({ error: "Asset not found." }, { status: 404 });
    const object = await env.BUCKET.get(requestedKey);
    if (!object) return Response.json({ error: "Asset not found." }, { status: 404 });
    const filename = requestedKey.split("/").pop()?.replace(/^[^\-]+-/, "") || "download";
    const inline = new URL(request.url).searchParams.get("view") === "1";
    return new Response(object.body, { headers: { "Cache-Control": "private, no-store", "Content-Type": object.httpMetadata?.contentType || "application/octet-stream", "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}"` } });
  }
  const rows = await getDb().select().from(managedAssets).orderBy(desc(managedAssets.createdAt)).limit(100);
  return Response.json({ bucket: Boolean(env.BUCKET), assets: rows }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/cloud");
  if (!env.BUCKET) return Response.json({ error: "Object storage is not configured yet." }, { status: 503 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size || file.size > MAX_BYTES) return Response.json({ error: "Choose a file up to 10 MB." }, { status: 400 });
  if (!allowedTypes.has(file.type)) return Response.json({ error: "Only PNG, JPEG, WebP, and PDF files are supported." }, { status: 400 });
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100) || "asset";
  const key = `admin/${crypto.randomUUID()}-${safeName}`;
  await env.BUCKET.put(key, file.stream(), { httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" } });
  const now = new Date().toISOString();
  await getDb().insert(managedAssets).values({ objectKey: key, contentType: file.type, size: file.size, createdAt: now, updatedAt: now });
  return Response.json({ ok: true, key }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/cloud");
  if (!env.BUCKET) return Response.json({ error: "Object storage is not configured yet." }, { status: 503 });
  const body = await request.json().catch(() => ({})) as { key?: string };
  const key = typeof body.key === "string" && body.key.startsWith("admin/") ? body.key : "";
  if (!key) return Response.json({ error: "Invalid asset key." }, { status: 400 });
  await env.BUCKET.delete(key);
  await getDb().delete(managedAssets).where(eq(managedAssets.objectKey, key));
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
