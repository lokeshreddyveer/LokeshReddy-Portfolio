import { env } from "cloudflare:workers";

function secret() { const e = env as unknown as Record<string, string | undefined>; return e.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || ""; }
function b64(bytes: Uint8Array) { let out = ""; for (const byte of bytes) out += String.fromCharCode(byte); return btoa(out).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function unb64(value: string) { const raw = atob(value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4)); return Uint8Array.from(raw, c => c.charCodeAt(0)); }
async function key() { const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret())); return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]); }
export async function seal(value: Uint8Array) { const iv = crypto.getRandomValues(new Uint8Array(12)); const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(), value); const result = new Uint8Array(iv.length + encrypted.byteLength); result.set(iv); result.set(new Uint8Array(encrypted), iv.length); return b64(result); }
export async function unseal(value: string) { const packed = unb64(value); const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: packed.slice(0, 12) }, await key(), packed.slice(12)); return new Uint8Array(decrypted); }
export function randomId() { return b64(crypto.getRandomValues(new Uint8Array(18))); }
export async function hashCode(value: string) { const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)); return b64(new Uint8Array(digest)); }
export function newRecoveryCode() { return Array.from(crypto.getRandomValues(new Uint8Array(10))).map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase(); }
export function rpId(request: Request) { const configured = (env as unknown as Record<string, string | undefined>).WEBAUTHN_RP_ID || process.env.WEBAUTHN_RP_ID; return configured || new URL(request.url).hostname; }
export function origin(request: Request) { return (env as unknown as Record<string, string | undefined>).WEBAUTHN_ORIGIN || process.env.WEBAUTHN_ORIGIN || new URL(request.url).origin; }
