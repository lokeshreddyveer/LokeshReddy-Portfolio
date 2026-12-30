// The far view behind each chapter, hinting at where it happened. 1600 x 600, anchored to the road.
// Three depths: hills or skyline far off, the landmarks, then what grows or stands near the road.

const Scene = ({ children }: { children: React.ReactNode }) => <svg viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">{children}</svg>;

const rows = (x: number, y: number, cols: number, count: number, gap: number) =>
  Array.from({ length: cols * count }, (_, i) => ((i * 5 + 2) % 7 ? <rect key={`${x}-${y}-${i}`} x={x + (i % cols) * gap} y={y + Math.floor(i / cols) * gap} width="9" height="12" /> : null));

/** A row of rounded tree crowns along the ground. */
const Grove = ({ x, n, y = 600, fill }: { x: number; n: number; y?: number; fill: string }) => (
  <g fill={fill}>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${x + i * 46} ${y - (i % 3) * 6})`}><rect x="-3" y="-30" width="6" height="30" /><circle cy="-42" r="24" /><circle cx="-18" cy="-30" r="16" /><circle cx="18" cy="-30" r="16" /></g>)}</g>
);

const Ripples = ({ y, tone = "#fff" }: { y: number; tone?: string }) => (
  <g stroke={tone} strokeWidth="3" strokeLinecap="round" opacity=".45">{Array.from({ length: 36 }, (_, i) => <path key={i} d={`M${(i * 137) % 1580} ${y + ((i * 29) % 90)}h${14 + (i % 4) * 9}`} />)}</g>
);

const Coconut = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-5 0q14-70 4-140h8q14 70 3 140z" fill="#8c6248" />
    {[-168, -126, -90, -52, -10, 30].map((a, i) => <path key={a} d="M0 0q40-28 88 6-16-5-27 0l6 7q-32-12-67-13z" fill={i % 2 ? "#3d7d58" : "#4c8a63"} transform={`translate(3 -140) rotate(${a + 40})`} />)}
    <circle cx="-2" cy="-134" r="6" fill="#7c4f28" /><circle cx="9" cy="-133" r="6" fill="#8c5a2b" />
  </g>
);

// Andhra: the Krishna river and its barrage, low hills, a temple tower and coconut palms
export function Krishna() {
  return (
    <Scene>
      <circle cx="1250" cy="170" r="84" fill="#fff1c9" opacity=".4" /><circle cx="1250" cy="170" r="60" fill="#fff1c9" />
      <path d="M0 390Q260 250 520 390Q760 290 1040 400Q1300 300 1600 390V600H0z" fill="#efc3a2" opacity=".7" />
      <path d="M0 430Q220 300 470 430Q640 340 900 440Q1180 320 1600 430V600H0z" fill="#d99a72" opacity=".8" />
      {/* temple on its hill: tiers narrowing to the crown */}
      <g fill="#c4745c">
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={1020 + i * 15} y={404 - i * 34} width={180 - i * 30} height="30" /><rect x={1014 + i * 15} y={400 - i * 34} width={192 - i * 30} height="7" fill="#a95c46" /></g>)}
        <path d="M1093 230q17-44 34 0z" /><circle cx="1110" cy="200" r="6" fill="#ffd34d" />
        <path d="M1100 434v-22a10 10 0 0 1 20 0v22z" fill="#7a3f2e" />
      </g>
      <rect y="470" width="1600" height="130" fill="#6fb6d6" />
      <Ripples y={486} />
      {/* barrage: piers, gates and the road on top */}
      {Array.from({ length: 24 }, (_, i) => <g key={i} transform={`translate(${i * 70 + 10} 448)`}><path d="M0 0h16l5 56H-5z" fill="#b4766a" /><rect x="18" y="6" width="48" height="22" fill="#8a5a55" /></g>)}
      <rect y="434" width="1600" height="16" fill="#b4766a" /><path d="M0 426h1600" stroke="#b4766a" strokeWidth="3" />
      {Array.from({ length: 54 }, (_, i) => <path key={i} d={`M${i * 30} 434v-8`} stroke="#b4766a" strokeWidth="3" />)}
      <path d="M320 560q40 16 90 0l-10-12h-70z" fill="#7a4a30" /><path d="M364 548v-46l34 34h-34" fill="#fff4dc" />
      <Coconut x={90} y={560} /><Coconut x={160} y={590} s={0.8} /><Coconut x={1430} y={580} s={0.9} /><Coconut x={1512} y={550} />
    </Scene>
  );
}

// an Indian city: a four-minaret gate and a stone arch beside newer towers
export function IndiaCity() {
  return (
    <Scene>
      <g fill="#e8b09a" opacity=".65">{Array.from({ length: 17 }, (_, i) => <rect key={i} x={i * 96} y={360 + ((i * 53) % 110)} width="80" height="240" />)}</g>
      {[60, 190, 300, 1270, 1390, 1500].map((x, i) => {
        const y = 300 + (i % 3) * 50;
        return <g key={x}><rect x={x} y={y} width="96" height="320" fill="#d98d75" /><rect x={x + 70} y={y} width="26" height="320" fill="#10183d1a" /><rect x={x + 30} y={y - 16} width="34" height="16" fill="#c57a63" /><g fill="#ffe3c4">{rows(x + 12, y + 16, 4, 6, 20)}</g></g>;
      })}
      <g fill="#b9685a">
        <rect x="520" y="360" width="220" height="240" />
        <rect x="520" y="346" width="220" height="16" />
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${524 + i * 20} 346q6-20 12 0z`} />)}
        {[505, 575, 660, 730].map((x) => <g key={x}><rect x={x} y="250" width="24" height="350" /><path d={`M${x - 6} 252q18-52 36 0z`} /><path d={`M${x + 12} 224v-20`} stroke="#b9685a" strokeWidth="4" />{[280, 340, 420].map((y) => <rect key={y} x={x - 5} y={y} width="34" height="8" />)}</g>)}
        <path d="M590 600V470q40-70 80 0v130z" fill="#ffc2a1" />
        {[540, 690].map((x) => <path key={x} d={`M${x} 440v-30q16-24 32 0v30z`} fill="#8f4a40" />)}
        <circle cx="630" cy="390" r="15" fill="#fff1dc" /><path d="M630 390v-9M630 390h7" stroke="#8f4a40" strokeWidth="3" />
        <rect x="900" y="330" width="260" height="270" />
        <rect x="880" y="310" width="300" height="24" />
        <rect x="910" y="284" width="240" height="26" />
        <path d="M975 600V450a55 55 0 0 1 110 0v150z" fill="#ffc2a1" />
        {[915, 1100].map((x) => [360, 430].map((y) => <path key={`${x}${y}`} d={`M${x} ${y + 44}v-30q22-30 44 0v30z`} fill="#8f4a40" />))}
      </g>
      <path d="M0 560h1600" stroke="#8f4a40" strokeWidth="3" opacity=".4" />
      <Grove x={30} n={6} fill="#6d9a6a" /><Grove x={1240} n={7} fill="#6d9a6a" />
    </Scene>
  );
}

// Nottingham: the domed council house, the castle on its rock and an outlaw with a bow
export function Nottingham() {
  return (
    <Scene>
      <path d="M0 400Q260 330 560 420T1100 380T1600 400V600H0z" fill="#c2cfd8" opacity=".75" />
      <path d="M0 470Q300 420 640 480T1600 440V600H0z" fill="#9db3a4" />
      <g fill="#8d9bb8">
        <rect x="180" y="360" width="380" height="240" /><rect x="170" y="348" width="400" height="14" />
        <path d="M290 350l80-44 80 44z" />
        <rect x="310" y="270" width="120" height="40" />
        <path d="M305 272a65 70 0 0 1 130 0z" />
        {[325, 348, 370, 392, 415].map((x) => <rect key={x} x={x} y="272" width="6" height="36" fill="#c6d0e6" />)}
        <path d="M370 204v-30" stroke="#8d9bb8" strokeWidth="6" /><circle cx="370" cy="170" r="7" fill="#ffd34d" />
        {[200, 232, 264, 296, 428, 460, 492, 524].map((x) => <rect key={x} x={x} y="392" width="14" height="140" fill="#c6d0e6" />)}
        <path d="M1150 600l40-170h300l60 170z" fill="#8b8f84" />
        <path d="M1215 470l20 60M1300 460l-10 90M1420 480l16 70" stroke="#777b70" strokeWidth="6" />
        <rect x="1210" y="340" width="240" height="96" />
        {[1210, 1260, 1310, 1360, 1410].map((x) => <rect key={x} x={x} y="320" width="30" height="24" />)}
        {[1194, 1426].map((x) => <g key={x}><rect x={x} y="300" width="44" height="136" /><path d={`M${x - 4} 302h52l-26-40z`} fill="#6f7c9c" /></g>)}
        <g fill="#f4f1de">{rows(1250, 362, 6, 2, 28)}</g>
      </g>
      <g fill="#4d6b55" transform="translate(1040 500)">
        <ellipse cy="72" rx="44" ry="10" fill="#8d9bb8" />
        <circle cx="0" cy="-78" r="12" />
        <path d="M-12-66h24l10 66h-12l-10-38-10 38h-12zM-16-86l18-14 18 10z" />
        <path d="M30-104q34 34 0 70M30-104v70M6-52 40-68" fill="none" stroke="#4d6b55" strokeWidth="4" />
      </g>
      <Grove x={40} n={3} fill="#6f9479" /><Grove x={600} n={8} fill="#7ea488" /><Grove x={1500} n={3} fill="#6f9479" />
    </Scene>
  );
}

// London: the clock tower, the BT Tower, a bridge over the river and a red bus
export function London() {
  return (
    <Scene>
      <g fill="#a9b8da" opacity=".7">{Array.from({ length: 18 }, (_, i) => <rect key={i} x={i * 92} y={390 + ((i * 41) % 90)} width="76" height="130" />)}</g>
      <rect y="500" width="1600" height="100" fill="#6d86b8" />
      <Ripples y={506} />
      <g fill="#6c7fae">
        <rect x="180" y="220" width="86" height="300" />
        <path d="M172 222h102l-51-96z" /><path d="M223 126v-30" stroke="#6c7fae" strokeWidth="6" />
        <circle cx="223" cy="272" r="33" fill="#ffd34d" /><circle cx="223" cy="272" r="28" fill="#f4f1de" />
        <path d="M223 272v-20M223 272h15" stroke="#36406b" strokeWidth="6" />
        {[196, 214, 232, 250].map((x) => <path key={x} d={`M${x} 320v180`} stroke="#94a5cf" strokeWidth="4" />)}
        <rect x="266" y="380" width="340" height="140" />
        {Array.from({ length: 12 }, (_, i) => <g key={i}><path d={`M${272 + i * 28} 382v-18l6-14 6 14v18`} /><rect x={276 + i * 28} y="404" width="12" height="96" fill="#94a5cf" /></g>)}
        <rect x="1180" y="150" width="34" height="370" />
        {[170, 196, 222].map((y) => <g key={y}><rect x="1160" y={y} width="74" height="16" rx="6" /><path d={`M1166 ${y + 8}h62`} stroke="#bfe4ff" strokeWidth="3" strokeDasharray="6 5" /></g>)}
        <rect x="1192" y="96" width="10" height="60" />
        {[640, 880].map((x) => <g key={x}><rect x={x} y="330" width="56" height="190" /><path d={`M${x - 6} 332h68l-34-52z`} /><path d={`M${x + 28} 282v-22`} stroke="#6c7fae" strokeWidth="5" /><path d={`M${x + 16} 356h24v30h-24z`} fill="#f4f1de" /></g>)}
        <rect x="560" y="450" width="480" height="16" />
        <path d="M696 340q92 130 184 0M560 450q50-10 80-100M1040 450q-50-10-104-100" fill="none" stroke="#6c7fae" strokeWidth="7" />
        {[720, 752, 784, 816, 848].map((x) => <path key={x} d={`M${x} 450v-${x === 784 ? 46 : x === 752 || x === 816 ? 62 : 90}`} stroke="#6c7fae" strokeWidth="3" />)}
      </g>
      <g transform="translate(760 392)">
        <rect width="110" height="58" rx="8" fill="#d9283f" />
        <path d="M0 27h110" stroke="#a81d31" strokeWidth="3" />
        {[8, 34, 60, 86].map((x) => <g key={x} fill="#f4f7ff"><rect x={x} y="8" width="18" height="14" rx="2" /><rect x={x} y="31" width="18" height="14" rx="2" /></g>)}
        {[24, 86].map((x) => <g key={x}><circle cx={x} cy="58" r="9" fill="#10183d" /><circle cx={x} cy="58" r="3" fill="#c6cde6" /></g>)}
      </g>
      <Grove x={1300} n={6} y={520} fill="#5f8a74" />
    </Scene>
  );
}

// Kentucky: rolling bluegrass, white paddock fences, a red barn and a water tower
export function Bluegrass() {
  return (
    <Scene>
      <path d="M0 370Q340 270 700 380T1600 320V600H0z" fill="#bcdcc0" />
      <Grove x={520} n={9} y={404} fill="#7fb58f" />
      <path d="M0 400Q300 290 640 410T1600 350V600H0z" fill="#8fc7a0" />
      <path d="M0 480Q420 380 860 490T1600 450V600H0z" fill="#63ad7c" />
      <g transform="translate(1180 340)">
        <rect x="156" y="22" width="44" height="128" fill="#c9d3e6" /><path d="M156 22a22 22 0 0 1 44 0z" fill="#8d9bb8" />
        {[50, 80, 110].map((y) => <path key={y} d={`M156 ${y}h44`} stroke="#aab6cf" strokeWidth="3" />)}
        <path d="M0 60 26 18 70 0l44 18 26 42v90H0z" fill="#b8463c" />
        <path d="M-6 62 24 16 70-4l46 20 30 46" fill="none" stroke="#fff" strokeWidth="8" />
        <path d="M46 150v-60h48v60z" fill="#8f3029" stroke="#fff" strokeWidth="5" /><path d="M46 90l48 60M94 90l-48 60M58 40h24v26H58z" stroke="#fff" strokeWidth="4" fill="none" />
      </g>
      <g stroke="#7f93b0" strokeWidth="7" fill="#b9c9dd">
        <path d="M250 420 270 300M330 420 310 300M290 420V300M258 372l60-40M322 372l-60-40" fill="none" strokeWidth="5" />
        <ellipse cx="290" cy="270" rx="52" ry="38" />
      </g>
      {[[520, 470, 1], [640, 492, -1], [980, 484, 1]].map(([x, y, d]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${d} 1)`} fill="#7a4a30">
          <ellipse rx="27" ry="13" /><path d="M14-6 34-30l14 6-4 8-10 2-8 18z" /><path d="M-18 6l-4 26M-8 8v24M12 8v24M20 6l4 26" stroke="#7a4a30" strokeWidth="5" /><path d="M-26-4q-14 4-12 22M32-30l-14 22" stroke="#3d2418" strokeWidth="5" fill="none" />
        </g>
      ))}
      <g stroke="#fff" strokeWidth="6" fill="none">
        <path d="M0 520Q420 440 860 530T1600 500M0 545Q420 465 860 555T1600 525" />
        {Array.from({ length: 33 }, (_, i) => <path key={i} d={`M${i * 50} ${520 - Math.round(Math.sin((i / 32) * Math.PI * 2) * 34)}v44`} />)}
      </g>
      <Grove x={60} n={3} y={470} fill="#3f8a5c" /><Grove x={1480} n={3} y={490} fill="#3f8a5c" />
    </Scene>
  );
}

// a US skyline at night with the statue in the harbour
export function Skyline() {
  const towers = [[80, 300], [190, 210], [310, 340], [430, 150], [560, 280], [690, 200], [820, 320], [950, 120], [1090, 260], [1210, 330]];
  return (
    <Scene>
      <g fill="#2b3a7c" opacity=".65">{Array.from({ length: 19 }, (_, i) => <rect key={i} x={i * 76 + 20} y={300 + ((i * 67) % 130)} width="60" height="240" />)}</g>
      {towers.map(([x, y], i) => (
        <g key={x}>
          <rect x={x} y={y} width="96" height={520 - y} fill="#1c2a66" /><rect x={x + 68} y={y} width="28" height={520 - y} fill="#141f50" />
          {i % 3 === 0 && <path d={`M${x + 20} ${y}v-24h56v24M${x + 48} ${y - 24}v-34`} stroke="#1c2a66" strokeWidth="8" fill="#1c2a66" />}
          {i % 3 === 1 && <path d={`M${x} ${y}l48-40 48 40z`} fill="#1c2a66" />}
          <g fill="#ffd97a" opacity=".85">{rows(x + 12, y + 20, 4, Math.min(10, Math.floor((480 - y) / 22)), 22)}</g>
        </g>
      ))}
      <circle cx="998" cy="62" r="4" fill="#ff5d5d" />
      <rect y="520" width="1600" height="80" fill="#22357f" />
      <g stroke="#ffd97a" strokeWidth="4" opacity=".35">{towers.map(([x]) => <path key={x} d={`M${x + 30} 534h36M${x + 40} 548h22M${x + 26} 562h30`} />)}</g>
      <Ripples y={530} tone="#8fa3ff" />
      <g fill="#6fbfae" transform="translate(1440 300)">
        <path d="M-48 232h96l-12-20h-72z" fill="#6d7391" /><rect x="-34" y="150" width="68" height="62" fill="#8d93ab" /><rect x="-40" y="142" width="80" height="12" fill="#a7adc4" />
        <path d="M-20 144 -10 50h22l14 94z" />
        <path d="M-4 60-10 144M8 62l8 82" stroke="#4f9c8d" strokeWidth="4" />
        <circle cx="1" cy="36" r="15" />
        {[-60, -30, 0, 30, 60].map((a) => <path key={a} d="M1 22v-14" stroke="#6fbfae" strokeWidth="4" transform={`rotate(${a} 1 36)`} />)}
        <path d="M12 56l26-62h8L24 66z" /><rect x="-22" y="66" width="16" height="24" rx="2" />
        <circle cx="42" cy="-12" r="17" fill="#ffd34d" opacity=".3" /><circle cx="42" cy="-12" r="9" fill="#ffd34d" />
      </g>
    </Scene>
  );
}

// evening over a long red suspension bridge
export function Bridge() {
  return (
    <Scene>
      <circle cx="1150" cy="190" r="66" fill="#f4f1de" opacity=".15" /><circle cx="1150" cy="190" r="46" fill="#f4f1de" />
      <circle cx="1136" cy="178" r="9" fill="#dcd8c0" /><circle cx="1164" cy="204" r="6" fill="#dcd8c0" />
      <path d="M0 380Q300 290 620 390T1180 350T1600 380V600H0z" fill="#33448c" opacity=".7" />
      <path d="M0 420Q260 320 540 430T1100 400T1600 420V600H0z" fill="#25347a" />
      <g fill="#ffd97a" opacity=".8">{Array.from({ length: 60 }, (_, i) => <rect key={i} x={(i * 97) % 1590} y={420 + ((i * 31) % 66)} width="5" height="6" />)}</g>
      <rect y="500" width="1600" height="100" fill="#1d2b6b" />
      <g stroke="#ffd97a" strokeWidth="4" opacity=".3">{[420, 466, 1180, 1226].map((x) => <path key={x} d={`M${x - 14} 548h28M${x - 9} 564h18M${x - 12} 580h24`} />)}</g>
      <Ripples y={510} tone="#8fa3ff" />
      <g stroke="#c2503f" fill="none">
        {[420, 1180].map((x) => <path key={x} d={`M${x} 540V170M${x + 46} 540V170M${x} 220h46M${x} 300h46M${x} 380h46M${x} 220l46 80M${x + 46} 220l-46 80`} strokeWidth="11" />)}
        <path d="M0 410Q230 380 420 172M466 172Q823 600 1180 172M1226 172Q1400 380 1600 410" strokeWidth="6" />
        <path d="M0 460h1600" strokeWidth="14" />
        {Array.from({ length: 39 }, (_, i) => <path key={i} d={`M${i * 42} 460v-${30 + Math.round(Math.abs(Math.sin(i * 0.42)) * 60)}`} strokeWidth="2" />)}
      </g>
      {[443, 1203].map((x) => <circle key={x} cx={x} cy="162" r="6" fill="#ff5d5d" />)}
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={50 + i * 100} cy="449" r="4" fill="#ffd97a" />)}
      <Grove x={20} n={4} fill="#17235a" /><Grove x={1400} n={5} fill="#17235a" />
    </Scene>
  );
}
