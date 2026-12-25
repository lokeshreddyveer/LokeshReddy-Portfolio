import { env } from "cloudflare:workers";

function runtimeValue(key: string) {
  const workerEnv = env as unknown as Record<string, string | undefined>;
  return workerEnv[key] || process.env[key] || "";
}

export async function callEmailWorker(path: string, init: RequestInit = {}) {
  const base = runtimeValue("WORKER_API_URL").replace(/\/$/, "");
  const secret = runtimeValue("WORKER_API_SECRET");
  if (!base || !secret) throw new Error("Email API is not configured.");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${secret}`);
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  return fetch(`${base}${path}`, { ...init, headers, cache: "no-store" });
}
