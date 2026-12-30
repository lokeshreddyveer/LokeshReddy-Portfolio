import { projects } from "@/lib/portfolio";
import { shareCard } from "@/lib/share-card";

export const runtime = "edge";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return new Response("Not found", { status: 404 });
  return shareCard({
    label: `Project · ${project.label.split(" · ")[0]}`,
    title: project.title,
    text: project.outcome,
    footer: project.stack.slice(0, 3).join(" · "),
  });
}
