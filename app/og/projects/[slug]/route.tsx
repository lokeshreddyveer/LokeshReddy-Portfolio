import { ImageResponse } from "next/og";
import { projects } from "@/lib/portfolio";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function titleSize(title: string) {
  if (title.length > 62) return 47;
  if (title.length > 42) return 55;
  return 64;
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return new Response("Not found", { status: 404 });
  const category = project.label.split(" · ")[0];

  return new ImageResponse(
    <div style={{ background: "#060a10", color: "#f4f7fb", display: "flex", flexDirection: "column", height: "100%", overflow: "hidden", padding: "58px 68px", position: "relative", width: "100%", fontFamily: "Arial" }}>
      <div style={{ backgroundImage: "linear-gradient(rgba(56, 189, 248, 0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.10) 1px, transparent 1px)", backgroundSize: "56px 56px", display: "flex", inset: 0, position: "absolute" }} />
      <div style={{ background: "radial-gradient(circle, rgba(56,189,248,.38) 0, rgba(56,189,248,.08) 32%, transparent 70%)", display: "flex", height: 580, position: "absolute", right: -150, top: -220, width: 580 }} />
      <div style={{ alignItems: "center", display: "flex", justifyContent: "space-between", position: "relative" }}>
        <div style={{ color: "#38bdf8", display: "flex", fontSize: 20, fontWeight: 700, letterSpacing: 3 }}>CASE STUDY / {category.toUpperCase()}</div>
        <div style={{ color: "#8a96a8", display: "flex", fontSize: 18 }}>lokeshreddy.dev/projects</div>
      </div>
      <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", maxWidth: 1030, position: "relative" }}>
        <div style={{ background: "#38bdf8", display: "flex", height: 5, marginBottom: 26, width: 82 }} />
        <div style={{ display: "flex", fontSize: titleSize(project.title), fontWeight: 800, letterSpacing: -2.4, lineHeight: 1.04 }}>{project.title}</div>
        <div style={{ color: "#aeb8c7", display: "flex", fontSize: 23, lineHeight: 1.35, marginTop: 24, maxWidth: 940 }}>{project.summary}</div>
      </div>
      <div style={{ alignItems: "center", borderTop: "1px solid #273448", display: "flex", justifyContent: "space-between", paddingTop: 20, position: "relative" }}>
        <div style={{ color: "#f4f7fb", display: "flex", fontSize: 23, fontWeight: 700 }}>Lokesh Reddy V</div>
        <div style={{ color: "#38bdf8", display: "flex", fontSize: 18, fontWeight: 700 }}>{project.stack.slice(0, 3).join("  ·  ")}</div>
      </div>
    </div>,
    { ...size },
  );
}
