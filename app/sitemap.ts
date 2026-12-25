import type { MetadataRoute } from "next";
import { projects, fieldNotes } from "@/lib/portfolio";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const origin = "https://lokeshreddy.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  // Keep this list aligned with every public, indexable page in app/. API
  // routes and the XML feed are intentionally excluded from the sitemap.
  const routes = [
    "/",
    "/projects",
    "/apps",
    "/apps/streamsetu",
    "/apps/browsersetu",
    "/apps/vayusetu",
    "/experience",
    "/architecture",
    "/security",
    "/security/detail",
    "/about",
    "/contact",
    "/playground",
    "/studio",
    "/notes",
    "/resources",
    "/resume",
    "/lab/rag-debugger",
    "/lab/agent-trace",
    "/privacy",
    "/terms",
    "/standards",
    "/chats",
  ] as const;
  const updated = new Set(["/", "/projects", "/apps", "/apps/streamsetu", "/apps/browsersetu", "/apps/vayusetu", "/about", "/architecture"]);
  return [
    ...routes.map((path) => ({ url: `${origin}${path}`, ...(updated.has(path) ? { lastModified: "2026-10-19" } : {}), changeFrequency: "monthly" as const, priority: path === "/" ? 1 : 0.7 })),
    ...projects.map((project) => ({ url: `${origin}/projects/${project.slug}`, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...fieldNotes.map((note) => ({ url: `${origin}${note.href}`, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
