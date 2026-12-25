import { NextResponse } from "next/server";
import { adminSessionCookieName, isSameOrigin } from "@/app/chatgpt-auth";
import { getDb } from "@/db";
import { siteEvents } from "@/db/schema";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return new Response("Forbidden", { status: 403 });
  await getDb().insert(siteEvents).values({ name: "admin_logout", path: "/admin", label: "owner" }).catch(() => undefined);
  const response = NextResponse.redirect(new URL("/admin/login", request.url), { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(adminSessionCookieName(), "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  response.cookies.set("lr_admin_session", "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
