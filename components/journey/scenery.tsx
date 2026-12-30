// Flat shapes for the walk. Everything sits on a 0 0 W H box with the ground at the bottom edge.

export function Tree({ x, tall = false, tone = "#19a974" }: { x: number; tall?: boolean; tone?: string }) {
  const h = tall ? 150 : 96;
  return (
    <g transform={`translate(${x} ${220 - h})`}>
      <rect x="17" y={h - 40} width="10" height="40" fill="#8a5a3b" />
      <rect width="44" height={h - 30} rx="22" fill={tone} />
      <path d={`M22 0a22 22 0 0 1 22 22v${h - 74}a22 22 0 0 1-22 22z`} fill="#000" opacity=".12" />
    </g>
  );
}

export function Hills() {
  return (
    <svg className="scene" viewBox="0 0 600 220" aria-hidden="true">
      <path d="M40 220 170 80l130 140z" fill="#7b8cff" opacity=".55" />
      <path d="M170 80l130 140h-90z" fill="#000" opacity=".1" />
      <Tree x={20} />
      <Tree x={320} tall />
      <Tree x={372} tone="#12835a" />
      <Tree x={520} />
    </svg>
  );
}

export function Signpost() {
  return (
    <svg className="scene" viewBox="0 0 420 220" aria-hidden="true">
      <Tree x={10} tall tone="#12835a" />
      <rect x="196" y="90" width="12" height="130" fill="#8a5a3b" />
      <path d="M150 96h104l22 18-22 18H150z" fill="#ffb400" />
      <path d="M254 142H150l-22 18 22 18h104z" fill="#ff5d5d" />
      <Tree x={340} />
    </svg>
  );
}

export function Shelves() {
  const books = ["#ff5d5d", "#ffb400", "#2f5bff", "#19a974", "#7b4dff"];
  return (
    <svg className="scene" viewBox="0 0 560 220" aria-hidden="true">
      {[20, 330].map((left) => (
        <g key={left} transform={`translate(${left} 30)`}>
          <rect width="200" height="190" rx="8" fill="#3c2f7a" />
          {[0, 1, 2].map((row) => (
            <g key={row} transform={`translate(12 ${12 + row * 60})`}>
              {Array.from({ length: 11 }, (_, i) => (
                <rect key={i} x={i * 16} y={(i * 7 + row * 5) % 14} width="12" height={46 - ((i * 7 + row * 5) % 14)} fill={books[(i + row * 2) % books.length]} />
              ))}
              <rect x="-4" y="46" width="184" height="6" fill="#241b52" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

export function Factory() {
  return (
    <svg className="scene" viewBox="0 0 640 220" aria-hidden="true">
      <path d="M30 220V90l60 34V90l60 34V90l60 34v96z" fill="#33415c" />
      <rect x="44" y="40" width="22" height="70" fill="#ff5d5d" />
      {[62, 122, 182].map((x) => <rect key={x} x={x - 14} y="160" width="30" height="30" fill="#ffd34d" />)}
      <g className="spin" style={{ transformOrigin: "330px 150px" }}>
        <circle cx="330" cy="150" r="44" fill="none" stroke="#2f5bff" strokeWidth="20" strokeDasharray="17.3 17.3" />
        <circle cx="330" cy="150" r="30" fill="#2f5bff" />
        <circle cx="330" cy="150" r="10" fill="#fff" />
      </g>
      <g className="spin back" style={{ transformOrigin: "408px 186px" }}>
        <circle cx="408" cy="186" r="24" fill="none" stroke="#ffb400" strokeWidth="14" strokeDasharray="9.4 9.4" />
        <circle cx="408" cy="186" r="17" fill="#ffb400" />
      </g>
      <rect x="450" y="196" width="180" height="24" rx="12" fill="#1c2438" />
      {[468, 512, 556, 600].map((x) => <circle key={x} cx={x} cy="208" r="6" fill="#8b97b5" />)}
      <rect x="470" y="168" width="34" height="28" rx="4" fill="#19a974" />
      <rect x="560" y="162" width="34" height="34" rx="4" fill="#ff5d5d" />
    </svg>
  );
}

export function Flags() {
  return (
    <svg className="scene" viewBox="0 0 600 220" aria-hidden="true">
      <path d="M0 220c80-90 190-90 270 0z" fill="#e8794a" opacity=".6" />
      <path d="M260 220c80-130 220-130 340 0z" fill="#d85f4c" opacity=".55" />
      {[[80, "#2f5bff"], [230, "#19a974"], [390, "#ffb400"], [520, "#7b4dff"]].map(([x, tone], i) => (
        <g key={String(x)} transform={`translate(${x} ${120 - i * 16})`}>
          <rect width="5" height={100 + i * 16} fill="#2b2140" />
          <path className="wave" d="M5 2h48l-12 15 12 15H5z" fill={String(tone)} />
        </g>
      ))}
    </svg>
  );
}

export function Skyline() {
  const towers = [[20, 150], [84, 100], [140, 184], [430, 130], [492, 196], [556, 110]];
  return (
    <svg className="scene" viewBox="0 0 620 220" aria-hidden="true">
      {towers.map(([x, h]) => (
        <g key={x} transform={`translate(${x} ${220 - h})`}>
          <rect width="48" height={h} fill="#2c3a78" />
          <rect x="30" width="18" height={h} fill="#000" opacity=".2" />
          {Array.from({ length: Math.floor(h / 24) }, (_, i) => (
            <g key={i}>
              <rect x="9" y={10 + i * 22} width="9" height="11" fill="#ffd34d" opacity={(i + x) % 3 ? 1 : 0.25} />
              <rect x="27" y={10 + i * 22} width="9" height="11" fill="#ffd34d" opacity={(i + x) % 2 ? 0.25 : 1} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

export function Castle() {
  return (
    <svg className="scene" viewBox="0 0 420 220" aria-hidden="true">
      <Tree x={6} />
      <g fill="#6b7aa8">
        <rect x="100" y="70" width="60" height="150" />
        <rect x="260" y="70" width="60" height="150" />
        <rect x="150" y="110" width="120" height="110" />
        {[100, 124, 148, 260, 284, 308].map((x) => <rect key={x} x={x} y="54" width="12" height="18" />)}
      </g>
      <path d="M182 220v-60a28 28 0 0 1 56 0v60z" fill="#2b2140" />
      {[190, 204, 218, 232].map((x) => <rect key={x} x={x - 2} y="136" width="4" height="84" fill="#ffb400" />)}
      <path d="M130 54V14l34 11-34 11" fill="#ff5d5d" />
      <path d="M290 54V14l34 11-34 11" fill="#19a974" />
      <Tree x={362} tall tone="#12835a" />
    </svg>
  );
}

export function Mailbox() {
  return (
    <svg className="scene" viewBox="0 0 420 220" aria-hidden="true">
      <Tree x={20} tall />
      <rect x="216" y="130" width="14" height="90" fill="#8a5a3b" />
      <path d="M160 136V96a34 34 0 0 1 34-34h80a34 34 0 0 1 34 34v40z" fill="#ff5d5d" />
      <path d="M160 136V96a34 34 0 0 1 68 0v40z" fill="#c93d48" />
      <path d="M280 92V34h34v22h-28" fill="#ffd34d" />
      <path className="letter" d="M110 84h44v30h-44zm0 0 22 17 22-17" fill="#fff" stroke="#2b2140" strokeWidth="3" />
      <Tree x={350} tone="#12835a" />
    </svg>
  );
}
