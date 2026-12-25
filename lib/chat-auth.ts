import { env } from "cloudflare:workers";

const COOKIE = "__Host-lr_chat_session";
const SESSION_DAYS = 30;
const encoder = new TextEncoder();

function database() {
  const db = (env as unknown as { DB?: D1Database }).DB;
  if (!db) throw new Error("Chat database is unavailable.");
  return db;
}

function randomBytes(size: number) {
  const bytes = new Uint8Array(size);
  crypto.getRandomValues(bytes);
  return bytes;
}

function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function digest(value: string) {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))));
}

// Cloudflare Workers limits PBKDF2 to 100,000 iterations.
const PASSWORD_ITERATIONS = 100_000;

async function derive(password: string, salt: Uint8Array, iterations = PASSWORD_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" }, key, 256);
  return hex(new Uint8Array(bits));
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `pbkdf2$${PASSWORD_ITERATIONS}$${hex(salt)}$${await derive(password, salt)}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [algorithm, iterationText, saltText, expected] = stored.split("$");
  if (algorithm !== "pbkdf2" || !iterationText || !saltText || !expected) return false;
  const salt = new Uint8Array(saltText.match(/.{2}/g)?.map((pair) => Number.parseInt(pair, 16)) || []);
  if (salt.length !== 16) return false;
  const actual = await derive(password, salt, Number(iterationText));
  return actual.length === expected.length && actual.split("").reduce((difference, char, index) => difference | (char.charCodeAt(0) ^ expected.charCodeAt(index)), 0) === 0;
}

export function generateUserId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(10);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

export function readChatCookie(request: Request) {
  const value = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE}=`));
  return value?.slice(COOKIE.length + 1) || "";
}

export async function getChatUser(request: Request) {
  const raw = readChatCookie(request);
  if (!raw) return null;
  const tokenHash = await digest(raw);
  const row = await database().prepare("SELECT u.id, u.user_id AS userId FROM chat_sessions s JOIN chat_users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?").bind(tokenHash, Date.now()).first<{ id: string; userId: string }>();
  if (!row) return null;
  await database().prepare("UPDATE chat_sessions SET last_seen_at = ? WHERE token_hash = ?").bind(Date.now(), tokenHash).run();
  return row;
}

export async function createChatSession(userId: string) {
  const raw = hex(randomBytes(32));
  await database().prepare("INSERT INTO chat_sessions (token_hash, user_id, expires_at, last_seen_at) VALUES (?, ?, ?, ?)").bind(await digest(raw), userId, Date.now() + SESSION_DAYS * 86_400_000, Date.now()).run();
  return `${COOKIE}=${raw}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86_400}; Priority=High`;
}

export async function clearChatSession(request: Request) {
  const raw = readChatCookie(request);
  if (raw) await database().prepare("DELETE FROM chat_sessions WHERE token_hash = ?").bind(await digest(raw)).run();
  return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export async function enforceChatRateLimit(request: Request, scope: string, limit: number, windowMs = 60_000) {
  try {
    const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown";
    const fingerprint = await digest(`${scope}|${ip}|${request.headers.get("user-agent") || "unknown"}`);
    const bucket = Math.floor(Date.now() / windowMs);
    const key = `chat:${scope}:${bucket}:${fingerprint.slice(0, 32)}`;
    const db = database();
    await db.prepare("INSERT INTO rate_limit_buckets (key, count, reset_at, updated_at) VALUES (?, 1, ?, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at").bind(key, (bucket + 1) * windowMs, new Date().toISOString()).run();
    const row = await db.prepare("SELECT count, reset_at AS resetAt FROM rate_limit_buckets WHERE key = ?").bind(key).first<{ count: number; resetAt: number }>();
    return { allowed: Number(row?.count || 0) <= limit, retryAfter: Math.max(1, Math.ceil(((row?.resetAt || Date.now() + windowMs) - Date.now()) / 1000)) };
  } catch {
    return { allowed: false, retryAfter: 60 };
  }
}

export { database as chatDatabase };
