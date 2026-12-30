// Things that stand along the pavement. All drawn on a 160 x 160 box with the ground at the bottom.

export type Prop = "lamp" | "bench" | "bush" | "taxi" | "hydrant" | "mailbox" | "postbox" | "phonebox" | "bus" | "rickshaw" | "chai";

const ink = "#10183d";
const wheel = (x: number, r = 13) => <g key={x}><circle cx={x} cy={160 - r} r={r} fill={ink} /><circle cx={x} cy={160 - r} r={r * 0.4} fill="#c9d3f0" /></g>;

const drawings: Record<Prop, React.ReactNode> = {
  lamp: <><rect x="76" y="20" width="7" height="140" rx="3" fill={ink} /><circle cx="80" cy="18" r="13" fill="#ffe39a" /><circle cx="80" cy="18" r="30" fill="#ffe39a" opacity=".22" /></>,
  bench: <><rect x="24" y="108" width="112" height="12" rx="6" fill="#c98448" /><rect x="24" y="82" width="112" height="16" rx="6" fill="#d9965a" /><path d="M36 120v40M124 120v40M36 108V80M124 108V80" stroke={ink} strokeWidth="7" /></>,
  bush: <><circle cx="50" cy="136" r="26" fill="#2f9e74" /><circle cx="86" cy="126" r="36" fill="#3bb485" /><circle cx="120" cy="140" r="22" fill="#2f9e74" /></>,
  taxi: <><path d="M10 150v-30l28-6 20-28h52l24 28 18 8v28z" fill="#ffc531" stroke={ink} strokeWidth="4" /><path d="M62 92h20v22H48zM90 92h18l18 22H90z" fill="#bfe4ff" />{[44, 120].map((x) => wheel(x))}</>,
  hydrant: <><rect x="64" y="104" width="32" height="56" rx="8" fill="#e0453c" /><rect x="56" y="118" width="48" height="14" rx="7" fill="#c4332c" /><path d="M64 106a16 16 0 0 1 32 0z" fill="#c4332c" /></>,
  mailbox: <><rect x="74" y="112" width="12" height="48" fill="#8a5a3b" /><path d="M46 116V88a22 22 0 0 1 22-22h28a22 22 0 0 1 22 22v28z" fill="#2f5bff" stroke={ink} strokeWidth="4" /><path d="M110 84V58h18v12h-12" fill="#e0453c" /></>,
  postbox: <><rect x="56" y="66" width="48" height="94" rx="10" fill="#d9283f" /><rect x="50" y="56" width="60" height="16" rx="8" fill="#b81f34" /><rect x="66" y="88" width="28" height="7" rx="3" fill={ink} /></>,
  phonebox: <><rect x="50" y="30" width="60" height="130" rx="6" fill="#d9283f" /><path d="M50 36q30-20 60 0" fill="#b81f34" />{[52, 78, 104, 130].map((y) => <g key={y} fill="#bfe4ff"><rect x="58" y={y} width="19" height="20" /><rect x="83" y={y} width="19" height="20" /></g>)}</>,
  bus: <><rect x="8" y="50" width="144" height="100" rx="12" fill="#d9283f" />{[18, 50, 82, 114].map((x) => <g key={x} fill="#f4f7ff"><rect x={x} y="62" width="26" height="24" rx="3" /><rect x={x} y="102" width="26" height="24" rx="3" /></g>)}{[40, 120].map((x) => wheel(x))}</>,
  rickshaw: <><path d="M20 146V92q4-34 46-34h34q30 4 40 56l8 8v24z" fill="#ffc531" stroke={ink} strokeWidth="4" /><path d="M36 78h34v34H32zM82 76h22q16 8 22 36H82z" fill="#bfe4ff" /><path d="M20 128h128" stroke="#2f9e74" strokeWidth="12" />{[46, 120].map((x) => wheel(x))}</>,
  chai: <><rect x="30" y="100" width="100" height="60" rx="6" fill="#a5714a" /><path d="M20 70h120l-10-24H30z" fill="#2f9e74" /><path d="M36 70v34M124 70v34" stroke={ink} strokeWidth="6" /><path d="M62 100q-6-22 18-22t18 22z" fill="#c9d3f0" /><path d="M76 66q-8-10 0-18t0-16" stroke="#fff" strokeWidth="4" fill="none" /></>,
};

export default function Props({ items }: { items: Prop[] }) {
  return <>{items.map((item) => <svg key={item} viewBox="0 0 160 160" className={`street-prop is-${item}`}>{drawings[item]}</svg>)}</>;
}
