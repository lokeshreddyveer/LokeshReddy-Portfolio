import { NextResponse } from "next/server";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";
import { callEmailWorker } from "@/lib/worker-email";
import { getDb } from "@/db";
import { siteEvents } from "@/db/schema";
import { enforceRateLimit, recordError } from "@/lib/ops";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await requireSiteOwner("/admin/email");
  try {
    const url = new URL(request.url);
    const folder = url.searchParams.get("folder");
    const counts = url.searchParams.get("counts") === "1";
    const thread = url.searchParams.get("thread");
    const id = url.searchParams.get("id");
    const attachment = url.searchParams.get("attachment");
    const messageId = url.searchParams.get("message_id");
    const attachmentId = url.searchParams.get("attachment_id");
    if (attachment === "1" && messageId && attachmentId) {
      const response = await callEmailWorker(`/v1/messages/${encodeURIComponent(messageId)}/attachments/${encodeURIComponent(attachmentId)}`);
      return new Response(response.body, { status: response.status, headers: response.headers });
    }
    const params = new URLSearchParams();
    if (folder) params.set("folder", folder);
    for (const key of ["limit", "offset", "search"]) {
      const value = url.searchParams.get(key);
      if (value) params.set(key, value);
    }
    const path = counts
      ? "/v1/messages/counts"
        : thread && id
        ? `/v1/messages/${encodeURIComponent(id)}/thread`
        : folder
          ? `/v1/messages?${params.toString()}`
          : "/v1/messages";
    const response = await callEmailWorker(path);
    const body = await response.json().catch(() => ({ error: "Invalid Worker response" }));
    return NextResponse.json(body, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Email service unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/email");
  const requestUrl = new URL(request.url);
  const id = requestUrl.searchParams.get("id");
  try {
    if (id && requestUrl.searchParams.get("restore") === "1") {
      const response = await callEmailWorker(`/v1/messages/${encodeURIComponent(id)}/restore`, { method: "POST" });
      const body = await response.json().catch(() => ({ error: "Invalid Worker response" }));
      return NextResponse.json(body, { status: response.status });
    }
    const contentType = request.headers.get("content-type")?.toLowerCase() || "";
    if (!contentType.includes("application/json") && !contentType.includes("multipart/form-data")) return NextResponse.json({ error: "Invalid email request." }, { status: 415 });
    if (contentType.includes("multipart/form-data")) {
      const rawBody = await request.clone().arrayBuffer();
      const form = await request.formData();
      const formBody = String(form.get("body") || "").trim();
      if (!formBody || formBody.length > 10000) return NextResponse.json({ error: "Message body is required." }, { status: 400 });
      const path = id ? `/v1/messages/${encodeURIComponent(id)}/reply` : "/v1/messages/send";
      const response = await callEmailWorker(path, { method: "POST", headers: { "content-type": contentType }, body: rawBody });
      const result = await response.json().catch(() => ({ error: "Invalid Worker response" }));
      return NextResponse.json(result, { status: response.status });
    }
    if (id && (!/^[A-Za-z0-9_-]{1,160}$/.test(id) || Number(request.headers.get("content-length") || 0) > 20000)) return NextResponse.json({ error: "Invalid reply request." }, { status: 400 });
    const payload = await request.json() as { body?: unknown; recipient_email?: unknown; recipient_name?: unknown; subject?: unknown };
    if (id) {
      if (typeof payload.body !== "string" || payload.body.trim().length < 1 || payload.body.trim().length > 10000) return NextResponse.json({ error: "Reply must contain between 1 and 10,000 characters." }, { status: 400 });
      const limit = await enforceRateLimit(request, "admin-email-reply", 20, 60 * 60 * 1000);
      if (!limit.allowed) return NextResponse.json({ error: "Too many replies in a short period. Try again later." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter), "Cache-Control": "no-store" } });
    } else {
      if (typeof payload.recipient_email !== "string" || typeof payload.body !== "string" || !payload.recipient_email.trim() || !payload.body.trim() || payload.recipient_email.trim().length > 254 || payload.body.trim().length > 10000) return NextResponse.json({ error: "Recipient and message body are required." }, { status: 400 });
      const limit = await enforceRateLimit(request, "admin-email-send", 20, 60 * 60 * 1000);
      if (!limit.allowed) return NextResponse.json({ error: "Too many emails in a short period. Try again later." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter), "Cache-Control": "no-store" } });
    }
    const path = id ? `/v1/messages/${encodeURIComponent(id)}/reply` : "/v1/messages/send";
    const response = await callEmailWorker(path, { method: "POST", body: JSON.stringify(payload) });
    const body = await response.json().catch(() => ({ error: "Invalid Worker response" }));
    if (response.ok) await getDb().insert(siteEvents).values({ name: id ? "admin_email_reply" : "admin_email_send", path: "/admin/email", label: "sent" }).catch(() => undefined);
    return NextResponse.json(body, { status: response.status });
  } catch (error) {
    await recordError("/api/admin/email", error);
    return NextResponse.json({ error: "Unable to send reply" }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/email");
  const id = new URL(request.url).searchParams.get("id");
  try {
    const payload = await request.json();
    const path = id ? `/v1/drafts/${encodeURIComponent(id)}` : "/v1/drafts";
    const response = await callEmailWorker(path, {
      method: id ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => ({ error: "Invalid Worker response" }));
    return NextResponse.json(body, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to save draft" }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/email");
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Message id is required" }, { status: 400 });
  try {
    const response = await callEmailWorker(`/v1/messages/${encodeURIComponent(id)}`, { method: "PATCH", body: await request.text() });
    const body = await response.json().catch(() => ({ error: "Invalid Worker response" }));
    return NextResponse.json(body, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to update message" }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/email");
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Message id is required" }, { status: 400 });
  try {
    const permanent = new URL(request.url).searchParams.get("permanent") === "true";
    const response = await callEmailWorker(`/v1/messages/${encodeURIComponent(id)}${permanent ? "?permanent=true" : ""}`, { method: "DELETE" });
    const body = await response.json().catch(() => ({ error: "Invalid Worker response" }));
    return NextResponse.json(body, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to delete message" }, { status: 400 });
  }
}
