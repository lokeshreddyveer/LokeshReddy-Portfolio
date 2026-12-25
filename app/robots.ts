import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    // Direct Chat's public access screen must remain crawlable. Authenticated
    // chat data is never rendered to crawlers and all API/admin surfaces stay blocked.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/movies-and-shows", "/movies&shows"] }],
    sitemap: "https://lokeshreddy.dev/sitemap.xml",
  };
}
