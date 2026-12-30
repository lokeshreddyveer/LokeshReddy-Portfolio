// The places themselves. Each sits on a 900 x 500 box with the ground at the bottom.
// Light comes from the left, so right-hand faces carry a shade.

const ink = "#10183d";
const dark = "#10183d33";

/** A framed window with a sill and a glint; some have the light on. */
function Win({ x, y, w = 20, h = 28, lit = false, arch = false }: { x: number; y: number; w?: number; h?: number; lit?: boolean; arch?: boolean }) {
  return (
    <g>
      <path d={arch ? `M${x} ${y + h}v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z` : `M${x} ${y}h${w}v${h}h${-w}z`} fill={lit ? "#ffe59a" : "#9fc9ee"} stroke="#fff" strokeWidth="2.5" />
      <path d={`M${x + w / 2} ${y + 4}v${h - 4}M${x} ${y + h * 0.55}h${w}`} stroke="#fff" strokeWidth="1.5" />
      <path d={`M${x + 3} ${y + h * 0.45}l${w * 0.4} ${-h * 0.3}`} stroke="#fff" strokeWidth="2.5" opacity=".7" />
      <path d={`M${x - 3} ${y + h + 2}h${w + 6}`} stroke={dark} strokeWidth="4" />
    </g>
  );
}

function Grid({ x, y, cols, rows, dx, dy, w, h, arch }: { x: number; y: number; cols: number; rows: number; dx: number; dy: number; w?: number; h?: number; arch?: boolean }) {
  return <>{Array.from({ length: cols * rows }, (_, i) => <Win key={i} x={x + (i % cols) * dx} y={y + Math.floor(i / cols) * dy} w={w} h={h} arch={arch} lit={(i * 7 + 3) % 5 === 0} />)}</>;
}

/** Curtain wall for the office towers: floors and mullions with a reflection across them. */
function Glass({ x, y, w, h, tone, frame = "#ffffff55" }: { x: number; y: number; w: number; h: number; tone: string; frame?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={tone} />
      {Array.from({ length: Math.floor(h / 26) }, (_, i) => <path key={i} d={`M${x} ${y + 26 * (i + 1)}h${w}`} stroke={frame} strokeWidth="2" />)}
      {Array.from({ length: Math.floor(w / 28) }, (_, i) => <path key={i} d={`M${x + 28 * (i + 1)} ${y}v${h}`} stroke={frame} strokeWidth="1.5" />)}
      <path d={`M${x + w * 0.12} ${y}h${w * 0.2}l${-w * 0.12} ${h}h${-w * 0.2}z`} fill="#fff" opacity=".13" />
      <rect x={x + w * 0.74} y={y} width={w * 0.26} height={h} fill={dark} />
    </g>
  );
}

export function Tree({ x, s = 1, fill = "#2f9e74" }: { x: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} 500) scale(${s})`}>
      <ellipse cy="-1" rx="46" ry="6" fill={dark} />
      <path d="M-9 0q4-40 2-74h13q-2 36 4 74z" fill="#8a5a3b" />
      <path d="M0-52-20-86M2-60l22-30" stroke="#8a5a3b" strokeWidth="6" strokeLinecap="round" />
      {[[0, -130, 42], [-34, -102, 34], [34, -100, 34], [-6, -92, 38], [18, -126, 30]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={fill} />)}
      {[[-18, -140, 20], [-38, -112, 14], [8, -150, 14]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" opacity=".14" />)}
      <path d="M40-122q30 30-2 52-30 18-66-2 52 4 68-50z" fill={dark} />
    </g>
  );
}

function Palm({ x, s = 1 }: { x: number; s?: number }) {
  return (
    <g transform={`translate(${x} 500) scale(${s})`}>
      <ellipse cy="-1" rx="30" ry="5" fill={dark} />
      <path d="M-8 0q16-90 4-184h11q20 94 4 184z" fill="#a5714a" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-6 ${-18 * i - 12}h15`} stroke="#7c5236" strokeWidth="3" />)}
      {[-170, -128, -88, -46, -8, 30, 66].map((a, i) => (
        <g key={a} transform={`translate(2 -184) rotate(${a + 52})`}>
          <path d="M0 0q50-34 112 6-20-6-34 0l8 9q-18-9-30-6l6 10q-24-12-62-19z" fill={i % 2 ? "#1f9d6b" : "#2bb27d"} />
          <path d="M0 0q56-18 100 5" stroke="#157a52" strokeWidth="2" fill="none" />
        </g>
      ))}
      <circle cx="-5" cy="-176" r="8" fill="#8c5a2b" /><circle cx="9" cy="-175" r="8" fill="#a06a33" />
    </g>
  );
}

const Shrubs = ({ x, n, fill = "#2f9e74" }: { x: number; n: number; fill?: string }) => (
  <g>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${x + i * 34} 500)`}><path d="M-20 0q-2-22 14-20 6-14 18-2 14-2 10 22z" fill={fill} /><path d="M-10-14q6-6 12-2" stroke="#fff" strokeWidth="3" opacity=".25" fill="none" /></g>)}</g>
);

const Steps = ({ x, w }: { x: number; w: number }) => (
  <g fill="#e9dcc3" stroke="#10183d44" strokeWidth="1.5">{[0, 1, 2].map((i) => <rect key={i} x={x - (2 - i) * 9} y={482 + i * 6} width={w + (2 - i) * 18} height="6" />)}</g>
);

const Flag = ({ x, y, tone }: { x: number; y: number; tone: string }) => (
  <g><path d={`M${x} ${y}v-54`} stroke="#c6cde6" strokeWidth="3" /><path d={`M${x + 1} ${y - 54}q12-6 22 0t22 0v18q-12 6-22 0t-22 0z`} fill={tone} /></g>
);

const Sign = ({ x, y, w, text }: { x: number; y: number; w: number; text: string }) => (
  <g>
    <rect x={x + 3} y={y + 5} width={w} height="44" rx="8" fill={dark} />
    <rect x={x} y={y} width={w} height="44" rx="8" fill="#fff" stroke={ink} strokeWidth="3" />
    <text x={x + w / 2} y={y + 29} textAnchor="middle" fontSize="20" fontWeight="700" fill={ink} style={{ fontFamily: "var(--font-round)" }}>{text}</text>
  </g>
);

export function CampusIndia() {
  return (
    <svg viewBox="0 0 900 500">
      <Palm x={70} s={1.3} />
      <Palm x={830} s={1.1} />
      {/* two wings, with an arcade along the ground floor */}
      <rect x="180" y="258" width="540" height="242" fill="#d9714e" />
      <rect x="620" y="258" width="100" height="242" fill={dark} />
      {[166, 510].map((x) => <g key={x}><rect x={x} y="238" width="224" height="24" rx="4" fill="#f3d9b1" /><path d={`M${x} 262h224`} stroke="#b98c64" strokeWidth="4" />{Array.from({ length: 11 }, (_, i) => <rect key={i} x={x + 8 + i * 20} y="224" width="8" height="14" fill="#f3d9b1" />)}</g>)}
      <rect x="180" y="352" width="540" height="10" fill="#f3d9b1" />
      <Grid x={206} y={286} cols={4} rows={1} dx={44} dy={44} w={24} h={46} arch />
      <Grid x={542} y={286} cols={4} rows={1} dx={44} dy={44} w={24} h={46} arch />
      {[198, 242, 286, 330, 534, 578, 622, 666].map((x) => <path key={x} d={`M${x} 500v-84a17 17 0 0 1 34 0v84z`} fill="#8c3f2b" stroke="#f3d9b1" strokeWidth="5" />)}
      {/* clock tower */}
      <rect x="388" y="128" width="124" height="372" fill="#c65f3e" />
      <rect x="482" y="128" width="30" height="372" fill={dark} />
      {[388, 500].map((x) => <rect key={x} x={x} y="128" width="12" height="372" fill="#f3d9b1" />)}
      <path d="M376 130h148l-74-70z" fill="#f3d9b1" />
      <path d="M450 60v-22" stroke="#b98c64" strokeWidth="5" /><circle cx="450" cy="36" r="6" fill="#ffd34d" />
      <circle cx="450" cy="182" r="32" fill="#fff" stroke={ink} strokeWidth="5" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M450 156v5" stroke={ink} strokeWidth="2.5" transform={`rotate(${i * 30} 450 182)`} />)}
      <path d="M450 182v-18M450 182h14" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <path d="M410 500v-92a40 40 0 0 1 80 0v92z" fill="#5b2e22" stroke="#f3d9b1" strokeWidth="7" />
      <path d="M450 370v130" stroke="#f3d9b1" strokeWidth="3" />
      <Steps x={398} w={104} />
      <Sign x={350} y={252} w={200} text="KL University" />
      <Flag x={212} y={224} tone="#ff9933" />
      <Shrubs x={150} n={2} /><Shrubs x={712} n={2} />
    </svg>
  );
}

export function OfficeIndia() {
  return (
    <svg viewBox="0 0 900 500">
      <Palm x={110} />
      <Glass x={240} y={150} w={200} h={350} tone="#b83b34" />
      <rect x="232" y="138" width="216" height="14" rx="4" fill="#7e2a25" />
      <Grid x={262} y={172} cols={4} rows={6} dx={44} dy={46} w={24} h={28} />
      <Glass x={456} y={90} w={230} h={410} tone="#6c9bea" />
      <rect x="448" y="76" width="246" height="16" rx="4" fill="#e8edfb" />
      <path d="M640 76V36M626 46h28" stroke="#c6cde6" strokeWidth="4" /><circle cx="640" cy="34" r="5" fill="#ff5d5d" />
      <rect x="480" y="56" width="70" height="20" rx="3" fill="#c6cde6" />
      {/* entrance with a canopy */}
      <rect x="496" y="420" width="150" height="80" fill="#1f2d63" />
      <path d="M520 500v-68h44v68M578 500v-68h44v68" fill="#bfe4ff" stroke="#fff" strokeWidth="3" />
      <path d="M482 420h178l-10-14H492z" fill="#e8edfb" />
      <Sign x={470} y={356} w={200} text="Tech Mahindra" />
      {[[742, 190, "BERT"], [790, 280, "RoBERTa"]].map(([x, y, t]) => <g key={t as string}><path d={`M${(x as number) - 50} ${(y as number) + 22}h-44`} stroke="#fff" strokeWidth="4" strokeDasharray="3 9" strokeLinecap="round" /><Sign x={(x as number) - 50} y={y as number} w={120} text={t as string} /></g>)}
      <Tree x={820} s={0.9} />
      <Shrubs x={258} n={5} />
    </svg>
  );
}

export function CampusUk() {
  return (
    <svg viewBox="0 0 900 500">
      <Tree x={80} s={1.2} fill="#3a8f6a" />
      <rect x="190" y="242" width="520" height="258" fill="#b9a58c" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M190 ${270 + i * 26}h520`} stroke="#a58f75" strokeWidth="1.5" />)}
      <path d="M178 242h544l-22-34H200z" fill="#66768e" />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${206 + i * 21} 212l-6 26`} stroke="#56657c" strokeWidth="2" />)}
      {[190, 650].map((x) => (
        <g key={x}>
          <rect x={x} y="162" width="60" height="338" fill="#a8937a" />
          <rect x={x + 42} y="162" width="18" height="338" fill={dark} />
          <path d={`M${x - 8} 164h76l-38-78z`} fill="#5d6f86" /><path d={`M${x + 30} 86v-18`} stroke="#d8c9a8" strokeWidth="4" />
          <Win x={x + 18} y={190} w={24} h={46} arch /><Win x={x + 18} y={270} w={24} h={46} arch lit />
        </g>
      ))}
      <path d="M326 244l124-116 124 116z" fill="#a8937a" /><path d="M326 244l124-116 124 116" fill="none" stroke="#e6d8ba" strokeWidth="7" />
      <circle cx="450" cy="205" r="25" fill="#bfe4ff" stroke="#e6d8ba" strokeWidth="7" />
      {Array.from({ length: 4 }, (_, i) => <path key={i} d="M450 180v50" stroke="#e6d8ba" strokeWidth="3" transform={`rotate(${i * 45} 450 205)`} />)}
      {[272, 346, 530, 604].map((x, i) => <Win key={x} x={x - 10} y={326} w={34} h={76} arch lit={i === 2} />)}
      <path d="M408 500v-102q42-64 84 0v102z" fill="#4a3727" stroke="#e6d8ba" strokeWidth="9" />
      <path d="M450 368v132" stroke="#6b5139" strokeWidth="4" /><circle cx="440" cy="446" r="4" fill="#ffd34d" /><circle cx="460" cy="446" r="4" fill="#ffd34d" />
      <Steps x={394} w={112} />
      <Sign x={320} y={256} w={260} text="Nottingham Trent" />
      <Tree x={810} fill="#3a8f6a" />
      <Shrubs x={208} n={5} fill="#3a8f6a" /><Shrubs x={556} n={5} fill="#3a8f6a" />
    </svg>
  );
}

export function TelecomUk() {
  return (
    <svg viewBox="0 0 900 500">
      {/* mast with dishes */}
      <path d="M690 500 750 90l60 410M706 400h88M720 310h60M734 210h32M706 400l74-90M794 400l-74-90M720 310l46-100M780 310l-46-100" stroke={ink} strokeWidth="6" fill="none" />
      <ellipse cx="722" cy="190" rx="16" ry="22" fill="#e8edfb" stroke={ink} strokeWidth="3" /><ellipse cx="780" cy="270" rx="16" ry="22" fill="#e8edfb" stroke={ink} strokeWidth="3" />
      <circle cx="750" cy="80" r="14" fill="#ff5d5d" />
      {[40, 66, 92].map((r) => <path key={r} d={`M${750 - r} ${80 - r * 0.6}q-22 ${r * 0.6} 0 ${r * 1.2}M${750 + r} ${80 - r * 0.6}q22 ${r * 0.6} 0 ${r * 1.2}`} stroke="#fff" strokeWidth="6" fill="none" opacity=".8" />)}
      <rect x="180" y="222" width="420" height="278" rx="10" fill="#4b2f9c" />
      <rect x="500" y="222" width="100" height="278" fill={dark} />
      <rect x="170" y="208" width="440" height="18" rx="6" fill="#d9ccff" />
      <rect x="220" y="188" width="80" height="20" fill="#8b7ac4" /><rect x="456" y="182" width="50" height="26" fill="#8b7ac4" />
      <Grid x={204} y={310} cols={11} rows={3} dx={35} dy={44} w={20} h={28} />
      <path d="M330 500v-62h120v62" fill="#1f1650" /><path d="M346 500v-52h40v52M394 500v-52h40v52" fill="#bfe4ff" stroke="#fff" strokeWidth="3" />
      <path d="M314 438h152l-12-14H326z" fill="#d9ccff" />
      <Sign x={290} y={244} w={200} text="BT Group" />
      {[96, 624].map((x) => (
        <g key={x} transform={`translate(${x} 380)`}>
          <rect width="62" height="120" rx="8" fill={ink} /><rect x="4" y="4" width="54" height="112" rx="6" fill="#1b2655" />
          {[14, 38, 62, 86].map((y) => <g key={y}><rect x="10" y={y} width="30" height="7" rx="3" fill="#5b6a9c" /><circle cx="50" cy={y + 4} r="3.5" fill={y % 48 === 14 ? "#ffb400" : "#19c58b"} /></g>)}
        </g>
      ))}
      <Shrubs x={186} n={4} fill="#3a8f6a" /><Shrubs x={478} n={4} fill="#3a8f6a" />
    </svg>
  );
}

export function CampusUs() {
  return (
    <svg viewBox="0 0 900 500">
      <Tree x={90} s={1.4} />
      <rect x="220" y="262" width="460" height="238" fill="#a9443a" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M220 ${278 + i * 17}h460`} stroke="#923a32" strokeWidth="1.5" />)}
      <path d="M206 264h488l-28-36H234z" fill="#55637d" />
      {[252, 618].map((x) => <g key={x}><rect x={x} y="190" width="30" height="40" fill="#8f3a31" /><rect x={x - 4} y="184" width="38" height="8" fill="#e8edfb" /></g>)}
      <Grid x={238} y={296} cols={2} rows={3} dx={38} dy={62} w={24} h={38} />
      <Grid x={600} y={296} cols={2} rows={3} dx={38} dy={62} w={24} h={38} />
      {/* portico and cupola */}
      <path d="M296 264h308L450 168z" fill="#fff" /><path d="M322 254h256L450 190z" fill="#eef1fb" /><circle cx="450" cy="232" r="16" fill="#bfe4ff" stroke="#b9c2de" strokeWidth="4" />
      <rect x="306" y="262" width="288" height="24" fill="#e8edfb" />
      <rect x="320" y="286" width="260" height="200" fill="#8c3a31" />
      <path d="M424 486v-96a26 26 0 0 1 52 0v96z" fill="#5b2e22" stroke="#fff" strokeWidth="6" />
      {[330, 394, 494, 558].map((x) => <g key={x}><rect x={x - 12} y="286" width="24" height="200" fill="#fff" /><rect x={x + 3} y="286" width="9" height="200" fill="#d5dcf0" /><rect x={x - 16} y="286" width="32" height="10" fill="#fff" /><rect x={x - 16} y="476" width="32" height="10" fill="#fff" /></g>)}
      <rect x="424" y="112" width="52" height="66" fill="#fff" /><Win x={440} y={126} w={20} h={34} arch /><path d="M416 114h68l-34-50z" fill="#3b5a86" /><path d="M450 64V44" stroke="#c6cde6" strokeWidth="4" />
      <Flag x={450} y={66} tone="#3b5a86" />
      <Steps x={320} w={260} />
      <Sign x={330} y={214} w={240} text="Campbellsville" />
      <Tree x={800} s={1.1} />
      <Shrubs x={232} n={3} /><Shrubs x={606} n={3} />
    </svg>
  );
}

export function GlassTower() {
  return (
    <svg viewBox="0 0 900 500">
      <Glass x={120} y={260} w={140} h={240} tone="#5c74bd" />
      <rect x="114" y="250" width="152" height="12" rx="3" fill="#aab8e6" />
      <Glass x={300} y={62} w={260} h={438} tone="#1f46ad" frame="#9fd6ff66" />
      {[[356, 140], [412, 218], [328, 296], [496, 166], [468, 322], [384, 374], [440, 140]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="24" height="22" fill="#ffe59a" />)}
      <rect x="292" y="48" width="276" height="16" rx="4" fill="#9fd6ff" /><path d="M430 48V12" stroke="#c6cde6" strokeWidth="4" /><circle cx="430" cy="10" r="5" fill="#ff5d5d" />
      <path d="M372 500v-66h116v66" fill="#101c52" /><path d="M386 500v-54h40v54M434 500v-54h40v54" fill="#bfe4ff" stroke="#fff" strokeWidth="3" />
      <path d="M356 434h148l-14-16H370z" fill="#e8edfb" />
      <Sign x={350} y={82} w={160} text="KPMG" />
      <Glass x={590} y={200} w={170} h={300} tone="#2f4c99" />
      <rect x="584" y="190" width="182" height="12" rx="3" fill="#aab8e6" />
      <Tree x={830} s={0.9} /><Tree x={80} s={0.8} />
      <Shrubs x={300} n={2} /><Shrubs x={526} n={3} />
    </svg>
  );
}

export function BankPlatform() {
  return (
    <svg viewBox="0 0 900 500">
      <rect x="200" y="232" width="380" height="268" fill="#f3f7ff" />
      <rect x="500" y="232" width="80" height="268" fill="#10183d1f" />
      <path d="M180 234h420L390 118z" fill="#e4eafb" stroke={ink} strokeWidth="4" /><path d="M214 224h352L390 134z" fill="none" stroke="#aab6dd" strokeWidth="3" />
      <rect x="190" y="234" width="400" height="14" fill="#c9d3f0" />
      <Grid x={272} y={282} cols={1} rows={3} dx={1} dy={62} w={24} h={38} />
      <Grid x={482} y={282} cols={1} rows={3} dx={1} dy={62} w={24} h={38} />
      {[222, 322, 430, 530].map((x) => <g key={x}><rect x={x} y="248" width="30" height="240" fill="#c9d3f0" />{[7, 15, 23].map((d) => <path key={d} d={`M${x + d} 258v222`} stroke="#aab6dd" strokeWidth="3" />)}<rect x={x - 5} y="248" width="40" height="12" fill="#e4eafb" /><rect x={x - 5} y="478" width="40" height="12" fill="#e4eafb" /></g>)}
      <path d="M356 488v-104q34-30 68 0v104z" fill={ink} /><path d="M390 372v116" stroke="#4b5a99" strokeWidth="3" />
      <Steps x={196} w={388} />
      <Sign x={320} y={170} w={140} text="TCS" />
      <path d="M705 164l40 46M745 254l-40 46M705 344l40 46" stroke="#fff" strokeWidth="6" strokeDasharray="4 10" strokeLinecap="round" />
      {[["Plan", 640, 120], ["Check", 700, 210], ["Report", 640, 300], ["Approve", 700, 390]].map(([t, x, y]) => <Sign key={t as string} x={x as number} y={y as number} w={130} text={t as string} />)}
      <Tree x={90} s={1.1} />
      <Shrubs x={146} n={2} /><Shrubs x={602} n={1} />
    </svg>
  );
}

export function Horizon() {
  return (
    <svg viewBox="0 0 900 500">
      <circle cx="560" cy="500" r="190" fill="#ffd34d" /><circle cx="560" cy="500" r="150" fill="#ffe07a" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d="M560 270v-60" stroke="#ffd34d" strokeWidth="12" strokeLinecap="round" transform={`rotate(${(i - 4) * 22} 560 500)`} />)}
      <path d="M0 500q220-130 460 0z" fill="#2fae85" />
      <path d="M330 500q300-170 570-30v30z" fill="#1f8a68" />
      <path d="M430 500q40-50 110-70 40-12 30-30" stroke="#f3e2bd" strokeWidth="16" fill="none" strokeLinecap="round" />
      <g className="next-sign">
        <rect x="244" y="330" width="14" height="170" fill="#8a5a3b" />
        <Sign x={170} y={300} w={200} text="What’s next?" />
      </g>
      <Tree x={90} s={0.8} /><Tree x={810} s={0.7} fill="#2bb27d" />
    </svg>
  );
}

export function Plane() {
  return (
    <svg viewBox="0 0 260 110" className="story-plane">
      <path d="M20 62q0-20 40-20h130q50 4 56 20-6 16-56 18H70q-44-2-50-18z" fill="#fff" stroke={ink} strokeWidth="4" />
      <path d="M110 44 78 6h24l60 38zM112 80 84 108h22l56-28z" fill="#2f57d8" stroke={ink} strokeWidth="4" />
      <path d="M36 44 14 14h22l28 30z" fill="#d7263f" stroke={ink} strokeWidth="4" />
      {[120, 142, 164, 186].map((x) => <circle key={x} cx={x} cy="60" r="6" fill="#8fd0ff" stroke={ink} strokeWidth="2" />)}
    </svg>
  );
}
