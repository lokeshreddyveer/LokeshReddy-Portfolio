import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "cloudflare:workers";

export type ChatGPTUser = {
  userId: string;
  displayName: string;
  email: string;
  fullName: string | null;
};

const USER_ID_HEADER = "oai-authenticated-user-id";
const USER_EMAIL_HEADER = "oai-authenticated-user-email";
const USER_FULL_NAME_HEADER = "oai-authenticated-user-full-name";
const USER_FULL_NAME_ENCODING_HEADER =
  "oai-authenticated-user-full-name-encoding";
const PERCENT_ENCODED_UTF8 = "percent-encoded-utf-8";
const SIGN_IN_PATH = "/signin-with-chatgpt";
const SIGN_OUT_PATH = "/signout-with-chatgpt";
const CALLBACK_PATH = "/callback";
// __Host- cookies cannot be scoped to a subdomain and must be Secure + Path=/.
// This prevents session fixation across sibling subdomains.
const ADMIN_SESSION_COOKIE = "__Host-lr_admin_session";
const ADMIN_MFA_COOKIE = "__Host-lr_admin_mfa";
const adminLoginAttempts = new Map<string, { count: number; resetAt: number }>();

export async function getChatGPTUser(): Promise<ChatGPTUser | null> {
  const requestHeaders = await headers();
  const userId = requestHeaders.get(USER_ID_HEADER);
  const email = requestHeaders.get(USER_EMAIL_HEADER);
  if (!userId || !email) return null;

  const encodedFullName = requestHeaders.get(USER_FULL_NAME_HEADER);
  const fullName =
    encodedFullName &&
    requestHeaders.get(USER_FULL_NAME_ENCODING_HEADER) === PERCENT_ENCODED_UTF8
      ? safeDecodeURIComponent(encodedFullName)
      : null;

  return {
    userId,
    displayName: fullName ?? email,
    email,
    fullName,
  };
}

export async function requireChatGPTUser(
  returnTo: string,
): Promise<ChatGPTUser> {
  const user = await getChatGPTUser();
  if (user) return user;

  redirect(chatGPTSignInPath(returnTo));
}

const SITE_OWNER_ID = "c92b94f4-f4e9-4b8b-8a55-65db99fcdb1f";
const SITE_OWNER_EMAIL = "lokeshreddy432@gmail.com";

export async function requireSiteOwner(returnTo = "/admin/analytics") {
  if (await hasAdminSession()) return { userId: "local-admin", displayName: "Lokesh Reddy V", email: "owner", fullName: "Lokesh Reddy V" };
  redirect(`/admin/login?return_to=${encodeURIComponent(safeRelativeReturnPath(returnTo))}`);
}

function secretValue(key: string) {
  const workerEnv = env as unknown as Record<string, string | undefined>;
  return workerEnv[key] || process.env[key] || "";
}

export async function hasAdminSession() {
  const value = (await headers()).get("cookie")?.split(";").map((item) => item.trim()).find((item) => item.startsWith(`${ADMIN_SESSION_COOKIE}=`))?.slice(ADMIN_SESSION_COOKIE.length + 1);
  if (!value) return false;
  const [username, expires, signature] = value.split(".");
  if (!username || !expires || !signature || Number(expires) < Date.now()) return false;
  const configuredUsername = adminCredentials().username;
  if (!configuredUsername || username !== configuredUsername || !Number.isSafeInteger(Number(expires))) return false;
  return timingSafeEqual(signature, await signAdminSession(`${username}.${expires}`));
}

export async function signAdminSession(payload: string) {
  const secret = secretValue("ADMIN_SESSION_SECRET");
  if (secret.length < 32) throw new Error("Admin session secret is not configured securely.");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(bytes)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function adminCredentials() {
  return { username: secretValue("ADMIN_USERNAME"), password: secretValue("ADMIN_PASSWORD") };
}

export function adminSessionCookieName() { return ADMIN_SESSION_COOKIE; }
export function adminMfaCookieName() { return ADMIN_MFA_COOKIE; }
export async function signAdminMfa(payload: string) { return signAdminSession(`mfa:${payload}`); }
export async function hasAdminMfaPreauth() {
  const value = (await headers()).get("cookie")?.split(";").map((item) => item.trim()).find((item) => item.startsWith(`${ADMIN_MFA_COOKIE}=`))?.slice(ADMIN_MFA_COOKIE.length + 1);
  if (!value) return false; const [username, expires, signature] = value.split("."); if (!username || !expires || !signature || Number(expires) < Date.now()) return false;
  return username === adminCredentials().username && timingSafeEqual(signature, await signAdminMfa(`${username}.${expires}`));
}

function timingSafeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

export function requestClientKey(request: Request) {
  return request.headers.get("cf-connecting-ip")?.slice(0, 80) || "unknown-client";
}

export function constantTimeStringEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

export function consumeAdminLoginAttempt(request: Request, username: string) {
  const now = Date.now();
  if (adminLoginAttempts.size > 5000) for (const [key, value] of adminLoginAttempts) if (value.resetAt <= now) adminLoginAttempts.delete(key);
  const key = `${requestClientKey(request)}:${username.trim().toLowerCase().slice(0, 100)}`;
  const existing = adminLoginAttempts.get(key);
  if (!existing || existing.resetAt <= now) {
    adminLoginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return { allowed: true, retryAfter: 0 };
  }
  if (existing.count >= 5) return { allowed: false, retryAfter: Math.ceil((existing.resetAt - now) / 1000) };
  existing.count += 1;
  return { allowed: true, retryAfter: 0 };
}

export function clearAdminLoginAttempts(request: Request, username: string) {
  adminLoginAttempts.delete(`${requestClientKey(request)}:${username.trim().toLowerCase().slice(0, 100)}`);
}

/* Legacy ChatGPT owner check retained for non-admin callers. */
export async function requireLegacySiteOwner(returnTo = "/admin/analytics") {
  const user = await requireChatGPTUser(returnTo);
  if (user.userId !== SITE_OWNER_ID && user.email.toLowerCase() !== SITE_OWNER_EMAIL) redirect("/");
  return user;
}

export function chatGPTSignInPath(returnTo: string): string {
  const safeReturnTo = safeRelativeReturnPath(returnTo);
  return `${SIGN_IN_PATH}?return_to=${encodeURIComponent(safeReturnTo)}`;
}

export function chatGPTSignOutPath(returnTo = "/"): string {
  const safeReturnTo = safeRelativeReturnPath(returnTo);
  return `${SIGN_OUT_PATH}?return_to=${encodeURIComponent(safeReturnTo)}`;
}

function safeRelativeReturnPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//")) return "/";

  let url: URL;
  try {
    url = new URL(value, "https://app.local");
  } catch {
    return "/";
  }
  if (url.origin !== "https://app.local") return "/";
  if (isReservedAuthPath(url.pathname)) return "/";

  return `${url.pathname}${url.search}${url.hash}`;
}

function isReservedAuthPath(pathname: string): boolean {
  return (
    pathname === SIGN_IN_PATH ||
    pathname === SIGN_OUT_PATH ||
    pathname === CALLBACK_PATH
  );
}

function safeDecodeURIComponent(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}
