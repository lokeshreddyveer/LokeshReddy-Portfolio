import { env } from "cloudflare:workers";
import { chatDatabase } from "@/lib/chat-auth";

const DAY = 86_400_000;

function chicagoParts(value: Date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(value);
  return Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)])) as { year: number; month: number; day: number; hour: number };
}

export function nextChatCleanupAt(now = new Date()) {
  const current = chicagoParts(now);
  const target = new Date(now.getTime());
  if (current.hour >= 4) target.setTime(target.getTime() + DAY);
  const next = chicagoParts(target);
  const roughUtc = Date.UTC(next.year, next.month - 1, next.day, 4, 0, 0);
  const offsetText = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", timeZoneName: "longOffset", year: "numeric" }).formatToParts(target).find((part) => part.type === "timeZoneName")?.value || "GMT-05:00";
  const match = offsetText.match(/GMT([+-])(\d{2}):?(\d{2})/);
  const offsetMinutes = match ? (Number(match[2]) * 60 + Number(match[3])) * (match[1] === "+" ? 1 : -1) : -300;
  return roughUtc - offsetMinutes * 60_000;
}

export async function expireChatAttachments(now = Date.now()) {
  const rows = await chatDatabase().prepare("SELECT id, object_key AS objectKey FROM chat_attachments WHERE expires_at IS NOT NULL AND expires_at <= ?").bind(now).all<{ id: string; objectKey: string }>();
  const bucket = (env as unknown as { BUCKET?: R2Bucket }).BUCKET;
  if (bucket) await Promise.all((rows.results || []).map((row) => bucket.delete(row.objectKey)));
  if (rows.results?.length) await chatDatabase().prepare("DELETE FROM chat_attachments WHERE expires_at IS NOT NULL AND expires_at <= ?").bind(now).run();
  return rows.results?.length || 0;
}
