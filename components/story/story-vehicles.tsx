// The motorbike, the car and the bus. Flat colour, with light from above and shade below.

import { Head } from "./story-person";

const ink = "#10183d";

export type Vehicle = "bike" | "car" | "bus";

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#171c33" />
      <circle r={r * 0.84} fill="none" stroke="#2c3352" strokeWidth={r * 0.1} />
      <circle r={r * 0.62} fill="#d9dff2" stroke="#8b94b8" strokeWidth="2" />
      <g className="spin">
        {[0, 72, 144, 216, 288].map((a) => <path key={a} d={`M-2.4 0 -1.4 ${-r * 0.56}h2.8L2.4 0z`} fill="#8b94b8" transform={`rotate(${a})`} />)}
      </g>
      <circle r={r * 0.16} fill="#5a6288" />
    </g>
  );
}

function Bike() {
  return (
    <svg viewBox="0 0 260 200" width="260" height="200">
      <Wheel x={52} y={160} r={35} /><Wheel x={208} y={160} r={35} />
      {/* mudguards, frame, forks and exhaust */}
      <path d="M14 150q6-32 40-32 16 0 26 8l-6 9q-9-6-20-6-22 0-28 23z" fill="#b01f36" stroke={ink} strokeWidth="2.5" />
      <path d="M182 134q12-14 30-13 20 2 31 20l-9 6q-9-14-23-15-12 0-21 8z" fill="#b01f36" stroke={ink} strokeWidth="2.5" />
      <path d="M208 160 182 90" stroke="#9aa3c7" strokeWidth="9" strokeLinecap="round" />
      <path d="M52 160 96 134" stroke="#9aa3c7" strokeWidth="8" strokeLinecap="round" />
      <path d="M22 168h80q10 0 12-8" stroke="#c6cde6" strokeWidth="9" fill="none" strokeLinecap="round" />
      {/* engine */}
      <path d="M96 132h62l-8 34h-40z" fill="#4b5275" stroke={ink} strokeWidth="3" />
      {[140, 147, 154].map((y) => <path key={y} d={`M110 ${y}h34`} stroke="#aab2d4" strokeWidth="3" />)}
      <circle cx="120" cy="160" r="9" fill="#7b84ab" stroke={ink} strokeWidth="2" />
      {/* tank, side panel and seat */}
      <path d="M118 112q12-16 40-12 24 4 30 22l-18 14h-46z" fill="#e2304a" stroke={ink} strokeWidth="3" />
      <path d="M128 110q14-8 32-4" stroke="#ff8a9a" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M74 112h50l6 24H94z" fill="#b01f36" stroke={ink} strokeWidth="2.5" />
      <path d="M58 104q0-9 14-9h50q10 2 8 12l-6 6H68q-10 0-10-9z" fill={ink} />
      <path d="M70 99h46" stroke="#4b5275" strokeWidth="3" strokeLinecap="round" />
      <rect x="36" y="112" width="14" height="10" rx="4" fill="#ff5d5d" />
      {/* headlamp, handlebar and mirror */}
      <path d="M180 82q18-4 24 10l-6 12q-14 2-22-6z" fill="#e2304a" stroke={ink} strokeWidth="3" />
      <circle cx="200" cy="94" r="7" fill="#fff3b0" />
      <path d="M182 90 172 70h16" stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M180 70l4-20" stroke={ink} strokeWidth="3" /><ellipse cx="186" cy="47" rx="8" ry="5" fill="#9fd6ff" stroke={ink} strokeWidth="2.5" />
      <g className="rider">
        <path d="M98 98q22 6 42 26" stroke="#34427c" strokeWidth="19" fill="none" strokeLinecap="round" />
        <path d="M140 124 130 158" stroke="#34427c" strokeWidth="13" fill="none" strokeLinecap="round" />
        <path d="M124 154h12q12 3 14 9 0 3-4 3h-20q-4-3-2-12z" fill="#f2f4fb" stroke={ink} strokeWidth="2" />
        <path d="M96 100q-2-34 20-56 10-8 20 0 8 9-2 20l-16 20-4 18z" fill="#f08240" />
        <rect x="76" y="50" width="26" height="42" rx="11" fill="#1f9d74" stroke={ink} strokeWidth="2.5" transform="rotate(30 90 70)" />
        <path d="M122 56l22 30" stroke="#f08240" strokeWidth="13" strokeLinecap="round" />
        <path d="M144 86 174 72" stroke="#f08240" strokeWidth="10" strokeLinecap="round" />
        <circle cx="177" cy="71" r="6" fill="#c68a62" />
        <g transform="translate(128 33)"><Head beard={false} /></g>
        <path d="M109 32q-3-30 20-30 21 0 23 23-12-9-25-5l-5 14q-7 3-13-2z" fill="#2f5bff" stroke={ink} strokeWidth="3" />
        <path d="M116 14q9-8 21-5" stroke="#9db5ff" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function Car({ beard }: { beard: boolean }) {
  return (
    <svg viewBox="0 0 300 180" width="300" height="180">
      {/* body */}
      <path d="M8 138q-2-30 12-38 14-8 42-12l38-36q10-10 30-11h62q22 1 36 18l30 34q28 4 34 18 6 14 2 30-2 6-10 6H18q-9-1-10-9z" fill="#2f57d8" stroke={ink} strokeWidth="3.5" />
      <path d="M10 126h284q1 14-2 19H18q-8-2-8-19z" fill="#22409f" />
      <path d="M62 88q70-8 196 5" stroke="#8fabff" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* glass */}
      <path d="M68 86l34-32q8-8 22-8h24v40z" fill="#bfe4ff" stroke={ink} strokeWidth="3" />
      <path d="M156 46h30q16 1 27 14l22 27h-79z" fill="#bfe4ff" stroke={ink} strokeWidth="3" />
      <g className="rider" transform="translate(183 68)">
        <path d="M-20 19q2-14 20-14t20 14z" fill="#3b64d8" />
        <g transform="scale(.8)"><Head beard={beard} /></g>
      </g>
      <path d="M205 62l20 24M84 84l26-28" stroke="#fff" strokeWidth="5" opacity=".55" strokeLinecap="round" />
      {/* doors, mirror and lamps */}
      <path d="M152 46v92M84 90q-4 26 2 48M232 90q6 24 0 48" stroke={ink} strokeWidth="2" fill="none" />
      <path d="M124 100h16M192 100h16" stroke="#cdd8ff" strokeWidth="5" strokeLinecap="round" />
      <path d="M236 86q14-6 18 4l-4 6h-14z" fill="#2f57d8" stroke={ink} strokeWidth="2.5" />
      <path d="M12 104q10-4 18-2v12H10z" fill="#ff5d5d" stroke={ink} strokeWidth="2" />
      <path d="M270 102q16 2 22 16l-20 2z" fill="#fff3b0" stroke={ink} strokeWidth="2" />
      <path d="M262 132h30M10 132h26" stroke="#c6cde6" strokeWidth="6" strokeLinecap="round" />
      {/* arches and wheels */}
      <path d="M40 146a34 34 0 0 1 68 0M196 146a34 34 0 0 1 68 0" fill={ink} />
      <Wheel x={74} y={146} r={29} /><Wheel x={230} y={146} r={29} />
    </svg>
  );
}

function Bus({ beard }: { beard: boolean }) {
  return (
    <svg viewBox="0 0 340 206" width="340" height="206">
      <path d="M8 170V30q2-20 26-22h262q28 2 34 34l4 40v88q-2 8-10 8H16q-7-1-8-8z" fill="#d7263f" stroke={ink} strokeWidth="3.5" />
      <path d="M8 150h326v20q-2 8-10 8H16q-8 0-8-8z" fill="#9f1830" />
      <path d="M20 16h280q18 2 24 16H12q2-12 8-16z" fill="#f45d70" />
      {/* two decks of windows */}
      {[22, 74, 126, 178, 230].map((x) => <g key={x}><rect x={x} y="40" width="44" height="34" rx="7" fill="#bfe4ff" stroke={ink} strokeWidth="2.5" /><path d={`M${x + 8} 68l18-22`} stroke="#fff" strokeWidth="4" opacity=".6" /></g>)}
      {[22, 74, 126, 178].map((x) => <g key={x}><rect x={x} y="96" width="44" height="40" rx="7" fill="#bfe4ff" stroke={ink} strokeWidth="2.5" /><path d={`M${x + 8} 130l18-26`} stroke="#fff" strokeWidth="4" opacity=".6" /></g>)}
      <rect x="230" y="96" width="36" height="76" rx="5" fill="#cfeaff" stroke={ink} strokeWidth="2.5" /><path d="M248 96v76" stroke={ink} strokeWidth="2" />
      <path d="M276 40h42q8 4 10 16l2 30h-54z" fill="#bfe4ff" stroke={ink} strokeWidth="2.5" />
      <path d="M278 96h48v44h-48z" fill="#bfe4ff" stroke={ink} strokeWidth="2.5" />
      <rect x="120" y="80" width="100" height="13" rx="4" fill="#fff6d0" />
      <text x="170" y="90" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink}>CITY CENTRE</text>
      <g className="rider" transform="translate(148 118)">
        <path d="M-18 18q2-13 18-13t18 13z" fill="#f08240" />
        <g transform="scale(.72)"><Head beard={beard} /></g>
      </g>
      <path d="M322 148h10v12h-10z" fill="#fff3b0" /><path d="M9 146h8v16H9z" fill="#ffb400" />
      <path d="M42 172a34 34 0 0 1 68 0M234 172a34 34 0 0 1 68 0" fill={ink} />
      <Wheel x={76} y={174} r={28} /><Wheel x={268} y={174} r={28} />
    </svg>
  );
}

export function Ride({ kind, beard }: { kind: Vehicle; beard: boolean }) {
  return kind === "bike" ? <Bike /> : kind === "bus" ? <Bus beard={beard} /> : <Car beard={beard} />;
}
