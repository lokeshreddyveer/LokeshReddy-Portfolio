import { shareCard } from "@/lib/share-card";

export const runtime = "edge";

const labels: Record<string, string> = {
  about: "About",
  contact: "Get in touch",
  experience: "Where I’ve worked",
  projects: "Projects",
  resume: "Résumé",
  "how-i-build": "How I build",
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const path = (url.searchParams.get("path") || "/").slice(0, 90);
  const title = (url.searchParams.get("title") || "Lokesh Reddy V").replace(/\s+\|\s+Lokesh Reddy V$/, "").slice(0, 90);
  const text = (url.searchParams.get("description") || "").slice(0, 170);
  return shareCard({
    label: labels[path.split("/")[1] ?? ""] ?? "Portfolio",
    title: path === "/" ? "Lokesh Reddy V" : title,
    text,
    footer: "lokeshreddy.dev",
  });
}
