import { NextResponse } from "next/server";
import { requireSiteOwner } from "@/app/chatgpt-auth";
import { callEmailWorker } from "@/lib/worker-email";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await requireSiteOwner("/admin/email");
  const url = new URL(request.url);
  const messageId = url.searchParams.get("message_id");
  const attachmentId = url.searchParams.get("attachment_id");

  if (!messageId || !attachmentId) {
    return NextResponse.json({ error: "Attachment identifiers are required" }, { status: 400 });
  }

  const response = await callEmailWorker(
    `/v1/messages/${encodeURIComponent(messageId)}/attachments/${encodeURIComponent(attachmentId)}`,
  );

  return new Response(response.body, {
    status: response.status,
    headers: response.headers,
  });
}
