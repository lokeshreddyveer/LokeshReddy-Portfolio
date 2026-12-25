import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const sectionStyles: Record<string, { label: string; accent: string }> = {
  apps: { label: "INDEPENDENT APPS", accent: "#a9d7bd" },
  about: { label: "ENGINEERING APPROACH", accent: "#38bdf8" },
  architecture: { label: "SYSTEM ARCHITECTURE", accent: "#38bdf8" },
  chats: { label: "PRIVATE COMMUNICATION", accent: "#22d3ee" },
  contact: { label: "OPEN CHANNEL", accent: "#f59e0b" },
  experience: { label: "ENGINEERING RECORD", accent: "#60a5fa" },
  lab: { label: "INTERACTIVE LAB", accent: "#a78bfa" },
  notes: { label: "FIELD NOTES", accent: "#a78bfa" },
  playground: { label: "AI PLAYGROUND", accent: "#a78bfa" },
  projects: { label: "PRODUCTION SYSTEMS", accent: "#38bdf8" },
  resources: { label: "AI ENGINEERING FIELD GUIDE", accent: "#34d399" },
  resume: { label: "GENERATIVE AI ENGINEER", accent: "#38bdf8" },
  security: { label: "AI SECURITY LAB", accent: "#ff7a3d" },
  standards: { label: "ENGINEERING STANDARDS", accent: "#34d399" },
  studio: { label: "ENGINEERING STUDIO", accent: "#f59e0b" },
};

function cleanTitle(value: string) {
  return value.replace(/\s+\|\s+Lokesh Reddy V$/, "").slice(0, 110);
}

function titleSize(title: string) {
  if (title.length > 68) return 50;
  if (title.length > 42) return 58;
  return 68;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const path = (url.searchParams.get("path") || "/").slice(0, 90);
  const title = cleanTitle(url.searchParams.get("title") || "Lokesh Reddy V");
  const description = (url.searchParams.get("description") || "Production Generative AI systems built for evidence, control, and operational reliability.").slice(0, 240);
  const section = path.split("/").filter(Boolean)[0] || "home";
  const style = path === "/apps/vayusetu" ? { label: "VAYUSETU / NETWORK CONTROL", accent: "#73d6c2" } : path === "/apps/browsersetu" ? { label: "BROWSERSETU / NATIVE WEB BROWSER", accent: "#b3c9ee" } : path === "/apps/streamsetu" ? { label: "STREAMSETU / NATIVE MEDIA PLAYER", accent: "#a9d7bd" } : sectionStyles[section] || { label: "PRODUCTION GENAI", accent: "#38bdf8" };

  return new ImageResponse(
    <div style={{ background: "#060a10", color: "#f4f7fb", display: "flex", flexDirection: "column", height: "100%", overflow: "hidden", padding: "58px 68px", position: "relative", width: "100%", fontFamily: "Arial" }}>
      <div style={{ backgroundImage: "linear-gradient(rgba(82, 116, 154, 0.11) 1px, transparent 1px), linear-gradient(90deg, rgba(82, 116, 154, 0.11) 1px, transparent 1px)", backgroundSize: "56px 56px", display: "flex", inset: 0, position: "absolute" }} />
      <div style={{ background: `radial-gradient(circle, ${style.accent}55 0, ${style.accent}18 25%, transparent 68%)`, display: "flex", height: 560, position: "absolute", right: -150, top: -210, width: 560 }} />
      <div style={{ alignItems: "center", display: "flex", justifyContent: "space-between", position: "relative" }}>
        <div style={{ color: style.accent, display: "flex", fontSize: 20, fontWeight: 700, letterSpacing: 3 }}>{style.label} / LRV</div>
        <div style={{ color: "#8a96a8", display: "flex", fontSize: 18, letterSpacing: 1 }}>lokeshreddy.dev{path === "/" ? "" : path}</div>
      </div>
      <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", maxWidth: 980, position: "relative" }}>
        <div style={{ background: style.accent, display: "flex", height: 5, marginBottom: 28, width: 82 }} />
        <div style={{ display: "flex", fontSize: titleSize(title), fontWeight: 800, letterSpacing: -2.5, lineHeight: 1.04 }}>{title}</div>
        <div style={{ color: "#aeb8c7", display: "flex", fontSize: 25, lineHeight: 1.35, marginTop: 28, maxWidth: 930 }}>{description}</div>
      </div>
      <div style={{ alignItems: "center", borderTop: "1px solid #273448", display: "flex", justifyContent: "space-between", paddingTop: 20, position: "relative" }}>
        <div style={{ color: "#f4f7fb", display: "flex", fontSize: 24, fontWeight: 700 }}>Lokesh Reddy V</div>
        <div style={{ color: style.accent, display: "flex", fontSize: 18, fontWeight: 700, letterSpacing: 2 }}>{section === "apps" ? "INDEPENDENT SOFTWARE" : "GENERATIVE AI ENGINEER"}</div>
      </div>
    </div>,
    { ...size },
  );
}
