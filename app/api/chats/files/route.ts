import { env } from "cloudflare:workers";
import { chatDatabase, enforceChatRateLimit, getChatUser, requireSameOrigin } from "@/lib/chat-auth";
import { expireChatAttachments, nextChatCleanupAt } from "@/lib/chat-retention";

export const dynamic = "force-dynamic";
const MAX_BYTES = 25 * 1024 * 1024;
const types = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm", "audio/mpeg", "audio/mp4", "audio/wav", "audio/webm", "application/pdf", "text/plain", "application/zip", "application/x-7z-compressed", "application/x-rar-compressed", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"]);
function json(data: unknown, status = 200) { return Response.json(data, { status, headers: { "Cache-Control": "no-store" } }); }

async function allowed(conversationId: string, userId: string) { return Boolean(await chatDatabase().prepare("SELECT 1 FROM chat_participants WHERE conversation_id = ? AND user_id = ?").bind(conversationId, userId).first()); }

export async function POST(request: Request) {
  if (!requireSameOrigin(request)) return json({ error: "Forbidden" }, 403);
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  const consent = await chatDatabase().prepare("SELECT upload_agreement_at AS agreedAt FROM chat_users WHERE id = ?").bind(user.id).first<{ agreedAt: number | null }>();
  if (!consent?.agreedAt) return json({ error: "Attachment consent is required before uploading.", code: "ATTACHMENT_CONSENT_REQUIRED" }, 428);
  await expireChatAttachments().catch(() => undefined);
  const rate = await enforceChatRateLimit(request, "files", 20, 60 * 60_000);
  if (!rate.allowed) return json({ error: "Too many uploads. Try again later." }, 429);
  const form = await request.formData();
  const conversationId = String(form.get("conversationId") || "");
  const file = form.get("file");
  if (!(file instanceof File) || !file.size || file.size > MAX_BYTES) return json({ error: "Choose a file up to 25 MB." }, 400);
  if (!types.has(file.type)) return json({ error: "That file type is not supported." }, 415);
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const signatureOk = file.type === "image/jpeg" ? bytes[0] === 0xff && bytes[1] === 0xd8 : file.type === "image/png" ? bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10" : file.type === "image/gif" ? new TextDecoder().decode(bytes.slice(0, 6)) === "GIF89a" || new TextDecoder().decode(bytes.slice(0, 6)) === "GIF87a" : file.type === "application/pdf" ? new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-" : file.type === "application/zip" || file.type.includes("officedocument") ? bytes[0] === 0x50 && bytes[1] === 0x4b : true;
  if (!signatureOk) return json({ error: "The file signature does not match its declared type." }, 415);
  if (!(await allowed(conversationId, user.id))) return json({ error: "Conversation not found." }, 404);
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(0, 120) || "file";
  const messageId = crypto.randomUUID();
  const attachmentId = crypto.randomUUID();
  const objectKey = `chat/${conversationId}/${messageId}/${attachmentId}-${safeName}`;
  const bucket = (env as unknown as { BUCKET?: R2Bucket }).BUCKET;
  if (!bucket) return json({ error: "Private file storage is unavailable." }, 503);
  await bucket.put(objectKey, file.stream(), { httpMetadata: { contentType: file.type, cacheControl: "private, no-store" } });
  await chatDatabase().batch([
    chatDatabase().prepare("INSERT INTO chat_messages (id, conversation_id, sender_id) VALUES (?, ?, ?)").bind(messageId, conversationId, user.id),
    chatDatabase().prepare("INSERT INTO chat_attachments (id, message_id, object_key, file_name, content_type, size, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(attachmentId, messageId, objectKey, file.name.slice(0, 240), file.type, file.size, nextChatCleanupAt()),
    chatDatabase().prepare("UPDATE chat_conversations SET updated_at = ? WHERE id = ?").bind(new Date().toISOString(), conversationId),
  ]);
  return json({ ok: true, messageId, attachmentId });
}

export async function GET(request: Request) {
  const user = await getChatUser(request);
  if (!user) return json({ error: "Sign in required." }, 401);
  await expireChatAttachments().catch(() => undefined);
  const url = new URL(request.url);
  const attachmentId = url.searchParams.get("id") || "";
  const row = await chatDatabase().prepare("SELECT a.object_key AS objectKey, a.file_name AS fileName, a.content_type AS contentType, a.expires_at AS expiresAt FROM chat_attachments a JOIN chat_messages m ON m.id = a.message_id JOIN chat_participants p ON p.conversation_id = m.conversation_id WHERE a.id = ? AND p.user_id = ?").bind(attachmentId, user.id).first<{ objectKey: string; fileName: string; contentType: string; expiresAt: number | null }>();
  const bucket = (env as unknown as { BUCKET?: R2Bucket }).BUCKET;
  if (!row || !bucket || (row.expiresAt && row.expiresAt <= Date.now())) return json({ error: "This media has expired." }, 410);
  const object = await bucket.get(row.objectKey);
  if (!object) return json({ error: "File not found." }, 404);
  const inline = url.searchParams.get("inline") === "1" && row.contentType.startsWith("image/");
  return new Response(object.body, { headers: { "Cache-Control": "private, no-store", "Content-Type": row.contentType, "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${row.fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}"` } });
}
