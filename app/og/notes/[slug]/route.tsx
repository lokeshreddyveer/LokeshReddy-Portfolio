import { ImageResponse } from "next/og";
import { fieldNotes } from "@/lib/portfolio";

export const runtime = "edge";
export const alt = "Lokesh Reddy V engineering note";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const accents: Record<string, string> = {
  "Security dossier": "#ff6b35",
  "Security note": "#ff6b35",
  "Architecture note": "#38bdf8",
  "Systems note": "#a78bfa",
  "Reliability note": "#34d399",
  "Decision note": "#fbbf24",
};

function titleLines(title: string): string[] {
  const words = title.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length >  thirtyFive()) {
      lines.push(current);
      current = word;
    } else current = candidate;
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

function thirtyFive() { return 36; }

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = fieldNotes.find((item) => item.slug === slug);
  if (!note) return new Response("Not found", { status: 404 });
  const accent = accents[note.type] ?? "#38bdf8";
  const lines = titleLines(note.title);
  return new ImageResponse(
    <div style={{ background: "#070b12", color: "#f4f7fb", display: "flex", flexDirection: "column", height: "100%", padding: "64px 72px", width: "100%", fontFamily: "Arial" }}>
      <div style={{ color: accent, display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase" }}>{note.type} / LRV ENGINEERING SYSTEMS</div>
      <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", maxWidth: 1060 }}>
        {lines.map((line, index) => <div key={line} style={{ display: "flex", fontSize: index === 0 ? 58 : 54, fontWeight: 800, letterSpacing: -2, lineHeight: 1.12 }}>{line}</div>)}
        <div style={{ color: "#a7b0bf", display: "flex", fontSize: 23, lineHeight: 1.35, marginTop: 28, maxWidth: 900 }}>{note.summary}</div>
      </div>
      <div style={{ alignItems: "center", borderTop: "1px solid #263244", display: "flex", justifyContent: "space-between", paddingTop: 22 }}>
        <div style={{ color: "#f4f7fb", display: "flex", fontSize: 24, fontWeight: 700 }}>lokeshreddy.dev/notes</div>
        <div style={{ color: accent, display: "flex", fontSize: 20, fontWeight: 700 }}>{note.tags.slice(0, 3).join("  ·  ")}</div>
      </div>
    </div>,
    { ...size },
  );
}
