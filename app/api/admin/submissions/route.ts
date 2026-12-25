import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { isSameOrigin, requireSiteOwner } from "@/app/chatgpt-auth";
import { ensureContactSubmissionsTable, getDb } from "@/db";
import { contactSubmissions } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  await requireSiteOwner("/admin/submissions");
  try {
    await ensureContactSubmissionsTable();
    const submissions = await getDb().select().from(contactSubmissions).orderBy(contactSubmissions.createdAt);
    return NextResponse.json({ submissions: submissions.reverse() }, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Submissions are unavailable." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await requireSiteOwner("/admin/submissions");
  try {
    const input = await request.json().catch(() => ({}));
    const id = typeof input.id === "string" ? input.id.slice(0, 80) : "";
    const status = input.status === "read" ? "read" : input.status === "new" ? "new" : "";
    if (!id || !status) return NextResponse.json({ error: "Invalid submission update." }, { status: 400 });
    await ensureContactSubmissionsTable();
    await getDb().update(contactSubmissions).set({ status, updatedAt: new Date().toISOString() }).where(eq(contactSubmissions.id, id));
    return NextResponse.json({ ok: true, id, status });
  } catch {
    return NextResponse.json({ error: "Unable to update submission." }, { status: 400 });
  }
}
