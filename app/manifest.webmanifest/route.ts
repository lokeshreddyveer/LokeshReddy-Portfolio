import { NextRequest } from "next/server";
import { appBySlug } from "@/lib/apps";

function safePath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export function GET(request: NextRequest) {
  const path = safePath(request.nextUrl.searchParams.get("path"));
  const app = path.startsWith("/apps/") ? appBySlug(path.split("/")[2]) : undefined;
  const isChats = path === "/chats" || path.startsWith("/chats/");
  const routeName = path === "/" ? "Lokesh AI" : isChats ? "Direct Chat" : `LRV · ${path.split("/").filter(Boolean).at(-1) || "Portfolio"}`;
  return Response.json({
    id: path,
    description: app?.summary || "Production GenAI engineering and independent native applications by Lokesh Reddy V.",
    name: app ? `${app.name} — Product Guide` : isChats ? "Direct Chat" : "Lokesh Reddy — Generative AI Engineer",
    short_name: (app?.name || routeName).slice(0, 20),
    start_url: path,
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    background_color: "#000000",
    theme_color: "#000000",
    prefer_related_applications: false,
    icons: app ? [{ src: app.icon, sizes: "1024x1024", type: "image/png", purpose: "any" }] : [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }],
  }, { headers: { "Cache-Control": "no-store, max-age=0", "Content-Type": "application/manifest+json; charset=utf-8" } });
}
