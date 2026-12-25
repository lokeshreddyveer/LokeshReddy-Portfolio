import { NextResponse } from "next/server";
import { isSameOrigin } from "@/app/chatgpt-auth";
import { ensureContactSubmissionsTable, getDb } from "@/db";
import { contactSubmissions } from "@/db/schema";
import { enforceRateLimit, recordError } from "@/lib/ops";

export const dynamic = "force-dynamic";

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function validEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validWebsite(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const limit = await enforceRateLimit(request, "public-contact", 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Please try again later." }, { status: 429, headers: { "retry-after": String(limit.retryAfter) } });
  }

  try {
    const input = await request.json().catch(() => ({}));
    const name = text(input.name, 100);
    const email = text(input.email, 254);
    const company = text(input.company, 160);
    const role = text(input.role, 160);
    const websiteUrl = text(input.website_url, 500);
    const subject = text(input.subject, 200);
    const message = text(input.message, 5000);
    const intent = text(input.intent, 120) || "General contact";

    if (text(input.website, 200) || name.length < 1 || !validEmail(email) || !validWebsite(websiteUrl) || subject.length < 1 || message.length < 1) {
      return NextResponse.json({ error: "Please provide your name, a valid email, a subject, and a message." }, { status: 400 });
    }

    await ensureContactSubmissionsTable();
    const timestamp = new Date().toISOString();
    const id = crypto.randomUUID();
    await getDb().insert(contactSubmissions).values({ id, name, email, company: company || null, role: role || null, websiteUrl: websiteUrl || null, intent, subject, message, status: "new", createdAt: timestamp, updatedAt: timestamp });
    return NextResponse.json({ ok: true, id, received_at: timestamp }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    await recordError("public-contact", error);
    return NextResponse.json({ error: "We could not deliver your message. Please use the email link instead." }, { status: 502 });
  }
}
