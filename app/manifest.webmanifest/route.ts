import { NextRequest } from "next/server";

function safePath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export function GET(request: NextRequest) {
  const path = safePath(request.nextUrl.searchParams.get("path"));
  const routeName = path === "/" ? "Lokesh Reddy" : `LRV · ${path.split("/").filter(Boolean).at(-1) || "Portfolio"}`;
  return Response.json({
    id: path,
    description: "Projects and career of Lokesh Reddy V.",
    name: "Lokesh Reddy — Generative AI Engineer",
    short_name: routeName.slice(0, 20),
    start_url: path,
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    background_color: "#171f3a",
    theme_color: "#171f3a",
    prefer_related_applications: false,
    icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }],
  }, { headers: { "Cache-Control": "no-store, max-age=0", "Content-Type": "application/manifest+json; charset=utf-8" } });
}
