import { eq, lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { errorEvents, rateLimitBuckets } from "@/db/schema";
import { expireChatAttachments } from "@/lib/chat-retention";

const encoder = new TextEncoder();

async function digest(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(bytes)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function requestKey(request: Request) {
  const forwarded = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "anonymous";
  return digest(`${forwarded}|${request.headers.get("user-agent") || "unknown"}`);
}

/** Durable, privacy-preserving D1 rate limit. Fails open if storage is unavailable. */
export async function enforceRateLimit(request: Request, route: string, limit = 30, windowMs = 60_000) {
  try {
    const now = Date.now();
    const bucket = Math.floor(now / windowMs);
    const key = `${route}:${bucket}:${(await requestKey(request)).slice(0, 32)}`;
    const db = getDb();
    await db.insert(rateLimitBuckets).values({ key, count: 1, resetAt: (bucket + 1) * windowMs, updatedAt: new Date().toISOString() }).onConflictDoUpdate({
      target: rateLimitBuckets.key,
      set: { count: sql`${rateLimitBuckets.count} + 1`, updatedAt: new Date().toISOString() },
    });
    const [row] = await db.select({ count: rateLimitBuckets.count }).from(rateLimitBuckets).where(eq(rateLimitBuckets.key, key)).limit(1);
    return { allowed: Number(row?.count || 0) <= limit, retryAfter: Math.max(1, Math.ceil(((bucket + 1) * windowMs - now) / 1000)) };
  } catch {
    return { allowed: true, retryAfter: 0 };
  }
}

export async function recordError(route: string, error: unknown, requestId?: string) {
  try {
    const message = (error instanceof Error ? error.message : String(error)).replace(/[\r\n\t]+/g, " ").slice(0, 300);
    await getDb().insert(errorEvents).values({ route: route.slice(0, 160), message, requestId: requestId?.slice(0, 80) || null });
  } catch {
    // Never mask the original request failure when telemetry storage is unavailable.
  }
}

export async function pruneOperationalData() {
  const db = getDb();
  const cutoff = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const now = Date.now();
  await db.delete(errorEvents).where(lt(errorEvents.createdAt, cutoff));
  await db.delete(rateLimitBuckets).where(lt(rateLimitBuckets.resetAt, now));
  const deletedChatAttachments = await expireChatAttachments(now);
  return { deletedBefore: cutoff, deletedChatAttachments };
}
