import type { MetadataRoute } from "next";
import { projects } from "@/lib/portfolio";

const origin = "https://lokeshreddy.dev";
// bump when the wording of the pages changes
const updated = "2026-12-26";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/projects", "/experience", "/how-i-build", "/how-i-build/reddy", "/about", "/contact", "/resume", "/privacy", "/terms"];
  return [...routes, ...projects.map((project) => `/projects/${project.slug}`)].map((path) => ({ url: `${origin}${path}`, lastModified: updated }));
}
