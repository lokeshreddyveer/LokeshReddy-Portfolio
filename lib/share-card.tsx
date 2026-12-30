import { ImageResponse } from "next/og";

// the picture shown when a link is shared: the same sky, road and robot as the site
export const size = { width: 1200, height: 630 };

const robot = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 120" width="192" height="240"><rect x="32" y="88" width="12" height="24" rx="5" fill="#1b2a66"/><rect x="28" y="106" width="22" height="12" rx="6" fill="#10183d"/><rect x="52" y="88" width="12" height="24" rx="5" fill="#2440b8"/><rect x="50" y="106" width="22" height="12" rx="6" fill="#17245c"/><rect x="14" y="58" width="18" height="30" rx="7" fill="#ffb400"/><rect x="24" y="56" width="50" height="38" rx="14" fill="#2f5bff"/><circle cx="56" cy="74" r="7" fill="#fff"/><circle cx="56" cy="74" r="3" fill="#19c58b"/><rect x="36" y="64" width="11" height="28" rx="5.5" fill="#1d42d6"/><rect x="45" y="8" width="4" height="14" fill="#10183d"/><circle cx="47" cy="7" r="6" fill="#ff5d5d"/><rect x="18" y="18" width="62" height="42" rx="18" fill="#fff"/><rect x="34" y="27" width="42" height="23" rx="11" fill="#10183d"/><circle cx="49" cy="38" r="4.5" fill="#7df0ff"/><circle cx="64" cy="38" r="4.5" fill="#7df0ff"/></svg>`,
)}`;

const hill = (left: number, width: number, height: number) => (
  <div style={{ display: "flex", position: "absolute", left, bottom: 78, width, height, borderRadius: `${width / 2}px ${width / 2}px 0 0`, background: "#10183d1f" }} />
);

export function shareCard({ label, title, text, footer }: { label: string; title: string; text: string; footer: string }) {
  const titleSize = title.length > 46 ? 48 : title.length > 28 ? 58 : 72;
  return new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", background: "#9fd6ff", color: "#10183d" }}>
        <div style={{ display: "flex", position: "absolute", right: 90, top: 56, width: 92, height: 92, borderRadius: 46, background: "#ffd34d" }} />
        {hill(560, 420, 130)}
        {hill(860, 460, 190)}
        {hill(-80, 380, 110)}

        <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 64, top: 56, width: 880 }}>
          <div style={{ display: "flex", alignSelf: "flex-start", background: "#d9283f", color: "#fff", fontSize: 24, padding: "10px 24px" }}>{label}</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 22, background: "#fff", borderRadius: 24, padding: "34px 40px", boxShadow: "12px 12px 0 #10183d26" }}>
            <div style={{ display: "flex", fontSize: titleSize, lineHeight: 1.08, letterSpacing: -1.5 }}>{title}</div>
            <div style={{ display: "flex", fontSize: 26, lineHeight: 1.4, marginTop: 20, color: "#3d4670" }}>{text}</div>
          </div>
        </div>

        <div style={{ display: "flex", position: "absolute", left: 0, bottom: 78, width: 1200, height: 18, background: "#19c58b" }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "absolute", left: 0, bottom: 0, width: 1200, height: 78, padding: "0 64px", background: "#9c6241", color: "#fff", fontSize: 24 }}>
          <div style={{ display: "flex" }}>Lokesh Reddy V · Generative AI Engineer</div>
          <div style={{ display: "flex" }}>{footer}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={robot} width={160} height={200} alt="" style={{ position: "absolute", right: 70, bottom: 88 }} />
      </div>
    ),
    size,
  );
}
