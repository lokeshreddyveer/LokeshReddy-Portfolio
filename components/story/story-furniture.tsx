// What is around him when he sits: bench or chair, desk, laptop and the things people leave on them.
// Drawn on the seated figure's 260 x 220 box, floor at 206.

const ink = "#10183d";
const line = { stroke: ink, strokeWidth: 2.5, strokeLinejoin: "round" } as const;

const Cup = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M13 4q8 0 7 7t-9 5" fill="none" stroke={ink} strokeWidth="2.5" />
    <path d="M0 0h14l-2 18H2z" fill="#fff" {...line} />
    <path d="M1 6h12v5H2z" fill="#d7263f" />
    <path className="steam" d="M4-5q-4-5 0-10M10-4q4-5 0-10" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
  </g>
);

/** Behind him. */
export function Seat({ desk }: { desk: boolean }) {
  return desk ? (
    <g>
      {/* office chair: curved back, padded seat, gas lift and five castors */}
      <path d="M38 76q-9 2-7 16l8 56q2 8 11 7l5-1-7-70q-2-10-10-8z" fill="#2c3766" {...line} />
      <path d="M38 86q-2 20 3 44" stroke="#5565a0" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="42" y="152" width="70" height="11" rx="5" fill="#2c3766" {...line} />
      <path d="M50 134h34M56 134v18" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <rect x="73" y="163" width="10" height="32" fill="#aab3d1" {...line} />
      <path d="M78 194 52 202M78 194l26 8M78 194v8" stroke={ink} strokeWidth="6" strokeLinecap="round" />
      {[52, 78, 104].map((x) => <circle key={x} cx={x} cy="205" r="4.5" fill={ink} />)}
    </g>
  ) : (
    <g>
      {/* park bench, side on: a leaning back rest, the seat and iron legs */}
      <path d="M66 156 52 90" stroke="#2c3766" strokeWidth="7" strokeLinecap="round" />
      {[94, 112, 130].map((y) => <rect key={y} x={50 + (y - 94) * 0.21} y={y} width="10" height="14" rx="4" fill="#c4834f" transform={`rotate(-12 ${55 + (y - 94) * 0.21} ${y + 7})`} {...line} />)}
      <path d="M66 162q-4 24-12 42M180 162q8 24 14 42M62 186h124" stroke="#2c3766" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="54" y="151" width="150" height="8" rx="4" fill="#d9995f" {...line} />
      <rect x="60" y="159" width="142" height="7" rx="3" fill="#b0703f" {...line} />
    </g>
  );
}

/** In front of him: desk or bench-side things. */
export function Table() {
  return (
    <g>
      <rect x="100" y="132" width="158" height="9" rx="3" fill="#e2b077" {...line} />
      <path d="M102 141h154v5H102z" fill="#b98350" />
      <path d="M118 146v60M244 146v60" stroke="#2c3766" strokeWidth="6" strokeLinecap="round" />
      <rect x="200" y="146" width="40" height="34" rx="3" fill="#c99560" {...line} />
      <path d="M200 163h40M214 155h12M214 172h12" stroke={ink} strokeWidth="2" strokeLinecap="round" />
      {/* lamp, mug, a notebook and a phone */}
      <path d="M240 132V92l-18-14" stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M229 71 212 84q-2-16 8-19z" fill="#ffd34d" {...line} />
      <path d="M214 86 196 130h44z" fill="#ffe9a8" opacity=".28" />
      <path d="M229 132h22" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <Cup x={203} y={114} />
      <rect x="102" y="127" width="24" height="5" rx="2" fill="#19a074" {...line} />
      <rect x="104" y="123" width="20" height="4" rx="1.5" fill="#fff" {...line} />
    </g>
  );
}

/** Open laptop, seen a little from his side so the screen shows. */
export function Laptop({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-4 0h56l6 5q0 2-3 2H-5q-3 0-3-2z" fill="#aab3d1" {...line} />
      <path d="M6 1.5h30" stroke="#5b6794" strokeWidth="2" strokeDasharray="4 2" />
      <path d="M50 0 66-48q2-5 7-4l1 1q3 2 2 5L58 2z" fill="#c9d3f0" {...line} />
      <path d="M50-4 64-46" stroke="#141c3f" strokeWidth="8" strokeLinecap="round" />
      {[["#7fd8ff", 0], ["#c4a7ff", 1], ["#5ee6ae", 2], ["#ffd9a0", 3], ["#7fd8ff", 4]].map(([tone, i]) => <path key={i as number} d={`M${52 + (i as number) * 2.5} ${-11 - (i as number) * 7}l1.6-4.8`} stroke={tone as string} strokeWidth="3" strokeLinecap="round" />)}
      <path d="M46-6 58-42" stroke="#9fd6ff" strokeWidth="7" opacity=".22" strokeLinecap="round" />
    </g>
  );
}

/** A student's bag on the ground and a drink on the bench. */
export function BenchThings() {
  return (
    <g>
      <path d="M208 172q0-14 13-14t13 14l2 30q0 4-4 4h-22q-4 0-4-4z" fill="#d7263f" {...line} />
      <path d="M214 160q0-9 7-9t7 9" fill="none" stroke={ink} strokeWidth="3" />
      <rect x="212" y="182" width="18" height="16" rx="4" fill="#a81d31" {...line} />
      <path d="M214 188h14" stroke="#ffd34d" strokeWidth="2" />
      <Cup x={188} y={133} />
    </g>
  );
}

/** What is pinned up: a queue of tickets, a network, a rising result or a plan that waits for approval. */
function Board({ work }: { work: string }) {
  if (work === "network.py")
    return (
      <g>
        <path d="M75 28 30 80M75 28v52M75 28l45 52M30 80h90" stroke="#9aa6c6" strokeWidth="3" />
        {[[75, 28], [30, 80], [75, 80], [120, 80]].map(([x, y], i) => <g key={x + y}><rect x={x - 14} y={y - 10} width="28" height="20" rx="4" fill={i ? "#bfe4ff" : "var(--accent-now)"} stroke="#2c3766" strokeWidth="2.5" /><circle cx={x + 7} cy={y} r="3" fill="#19c58b" /></g>)}
      </g>
    );
  if (work === "audit.py")
    return (
      <g>
        <path d="M18 14v80h116" stroke="#2c3766" strokeWidth="3" fill="none" />
        {[22, 34, 46, 62, 74].map((h, i) => <rect key={h} x={28 + i * 21} y={94 - h} width="13" height={h} rx="2" fill={i === 4 ? "var(--accent-now)" : "#b9c7ee"} />)}
        <path d="M32 62 56 52 76 40 98 26 120 16" stroke="#19a074" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </g>
    );
  if (work === "today.py")
    return (
      <g>
        {[["Plan", 16], ["Check", 46], ["Approve", 76]].map(([label, y], i) => <g key={label as string}><rect x="30" y={(y as number) - 4} width="90" height="22" rx="6" fill={i === 2 ? "var(--accent-now)" : "#e6ebfb"} /><text x="75" y={(y as number) + 12} textAnchor="middle" fontSize="13" fontWeight="700" fill={i === 2 ? "#fff" : ink}>{label}</text></g>)}
        <path d="M75 34v8M75 64v8" stroke="#2c3766" strokeWidth="3" />
      </g>
    );
  return (
    <g>
      {[[14, 16, "#ffe27a"], [56, 16, "#ffb3c1"], [98, 16, "#b9f0d6"], [14, 60, "#bfe4ff"], [98, 60, "#ffe27a"]].map(([x, y, tone]) => <g key={`${x}${y}`}><rect x={x as number} y={y as number} width="36" height="30" rx="3" fill={tone as string} /><path d={`M${(x as number) + 6} ${(y as number) + 11}h24M${(x as number) + 6} ${(y as number) + 19}h16`} stroke="#10183d77" strokeWidth="2.5" /></g>)}
      <path d="M52 75h38m-7-6 7 6-7 6" stroke="var(--accent-now)" strokeWidth="4" fill="none" />
    </g>
  );
}

/** A small server rack with its lights blinking. */
function Rack() {
  return (
    <g>
      <rect x="30" y="-48" width="80" height="48" rx="4" fill="#1b2655" stroke="#2c3766" strokeWidth="3" />
      {[-40, -26, -12].map((y, row) => <g key={y}><rect x="38" y={y} width="44" height="7" rx="2" fill="#5b6a9c" />{[90, 100].map((x, i) => <circle key={x} className="blink" style={{ animationDelay: `${-(row * 0.35 + i * 0.6)}s` }} cx={x} cy={y + 3.5} r="3" fill={i ? "#ffb400" : "#19c58b"} />)}</g>)}
    </g>
  );
}

/** The office seen from the open side. The board and the corner show what the work there was. */
export function Office({ work }: { work: string }) {
  const books = ["#d7263f", "#3b64d8", "#19a074", "#ffb400", "#7a4fd0", "#3b64d8", "#f08240"];
  return (
    <svg viewBox="0 0 600 430" preserveAspectRatio="xMidYMax slice" className="office-art">
      <rect width="600" height="430" fill="#f4ead9" />
      <path d="M0 0h600v26H0z" fill="#e5d6bd" />
      <rect y="300" width="600" height="92" fill="#e9dbc2" />
      <path d="M0 300h600M0 392h600" stroke="#cbb795" strokeWidth="5" />
      <rect y="394" width="600" height="36" fill="#b9825a" />
      <path d="M0 410h600M70 394l-14 36M210 394l-8 36M390 394l8 36M530 394l14 36" stroke="#96633f" strokeWidth="2" />
      {/* window with the city outside and a half drawn blind */}
      <g transform="translate(350 92)">
        <rect width="200" height="170" rx="6" className="office-sky" />
        <path d="M0 170v-50h26v-30h30v44h20v-62h34v54h22v-34h30v46h38v32z" fill="#7e93c9" />
        <path d="M10 130h6M36 104h6M84 96h6M96 112h6M140 118h6M172 140h6" stroke="#ffe59a" strokeWidth="6" />
        <rect width="200" height="34" fill="#dfe6f7" />
        <path d="M0 9h200M0 18h200M0 27h200" stroke="#b9c3e2" strokeWidth="2" />
        <rect width="200" height="170" rx="6" fill="none" stroke="#fff" strokeWidth="10" />
        <path d="M100 34v136M0 104h200" stroke="#fff" strokeWidth="5" />
        <path d="M-12 176h224" stroke="#cbb795" strokeWidth="10" strokeLinecap="round" />
      </g>
      <g transform="translate(34 96)">
        <rect width="150" height="110" rx="8" fill="#fff" stroke="#2c3766" strokeWidth="5" />
        <Board work={work} />
      </g>
      <g transform="translate(34 250)">
        {work === "network.py" ? <Rack /> : (
          <>
            {books.map((tone, i) => <rect key={i} x={6 + i * 13} y={-40 + (i % 3) * 5} width="11" height={40 - (i % 3) * 5} rx="2" fill={tone} />)}
            <path d="M108 0q-4-22 10-22t10 22z" fill="#d9714e" /><path d="M118-22q-18-6-14-22 14 2 14 22 0-22 16-24 4 18-16 24z" fill="#2fae85" />
          </>
        )}
        <rect y="0" width="150" height="9" rx="3" fill="#a5714a" />
      </g>
      <g transform="translate(552 394)">
        <path d="M-6-48q-46-20-38-66 36 8 38 66-6-70 24-98 26 40-24 98 10-46 46-52 2 40-46 52z" fill="#2fae85" />
        <path d="M-28-48h46l-7 50h-32z" fill="#d9714e" stroke="#2c3766" strokeWidth="3" />
      </g>
      <g transform="translate(192 0)"><path d="M0 0v62" stroke="#2c3766" strokeWidth="4" /><path d="M-30 90q0-30 30-30t30 30z" fill="var(--accent-now)" /><path d="M-28 90h56l44 120H-72z" fill="#ffe9a8" opacity=".25" /></g>
      <g transform="translate(264 120)"><circle r="26" fill="#fff" stroke="#2c3766" strokeWidth="5" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0-21v4" stroke="#2c3766" strokeWidth="2" transform={`rotate(${i * 30})`} />)}<path d="M0 0v-15M0 0h11" stroke="#2c3766" strokeWidth="3.5" strokeLinecap="round" /></g>
    </svg>
  );
}
