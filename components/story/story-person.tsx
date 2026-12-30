// One person, drawn facing right: walking, sitting, or just the head at a wheel.

import { BenchThings, Laptop, Seat, Table } from "./story-furniture";

const ink = "#10183d";
const skin = "#c68a62";
const shade = "#a96f4c";
const hair = "#1b1210";

export type Outfit = "student" | "engineer" | "graduate";

const tops: Record<Outfit, [string, string]> = { student: ["#f08240", "#cf6526"], engineer: ["#3b64d8", "#2c4cab"], graduate: ["#1b2250", "#10163a"] };

/** The head, centred on 0,0. */
export function Head({ beard = true }: { beard?: boolean }) {
  return (
    <g>
      {/* skull, brow, nose, lips and chin in one profile */}
      <path d="M-14-4C-14-18-4-21 5-19 13-17 15-9 14-4L19 5q1 3-3 3l-2 0q1 2 0 3l-1 1q2 2 0 4 1 6-6 7-8 1-13-5C-11 13-14 6-14-4z" fill={skin} />
      {beard && <path className="beard" d="M-8 4q4 8 12 7l5-2 6 1q1 2-1 3 2 2 0 3 1 7-7 8-12 0-15-20z" fill={hair} />}
      <path d="M-15 3C-20-13-9-24 4-23 14-22 19-15 15-10 9-14 3-13-1-10q-2 4-5 5l-2 8q-5 2-7 0z" fill={hair} />
      <path d="M-7-19q8-6 17-1" stroke="#4a342c" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="-5" cy="2" rx="3.4" ry="4.6" fill={skin} stroke={shade} strokeWidth="1.3" />
      <path d="M5-6q4-2 8 0" stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M6-1q3-2.6 6 0-3 2-6 0z" fill="#fff" />
      <circle cx="10" cy="-1" r="1.7" fill={hair} />
      <path d="M9 11q3 1 5 0" stroke="#7d3f34" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </g>
  );
}

const limb = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Leg({ side, cloth }: { side: "near" | "far"; cloth: string }) {
  return (
    <g className={`thigh is-${side}`}>
      <path d="M54 108v38" stroke={cloth} strokeWidth="17" {...limb} />
      <g className="shin">
        <path d="M54 146v34" stroke={cloth} strokeWidth="12.5" {...limb} />
        <path d="M48 178h10q12 2 14 7 0 3-4 3H49q-4-1-1-10z" fill={side === "near" ? "#f2f4fb" : "#c9cfe4"} stroke={ink} strokeWidth="2" />
      </g>
    </g>
  );
}

function Arm({ side, sleeve, children }: { side: "near" | "far"; sleeve: string; children?: React.ReactNode }) {
  return (
    <g className={`upper is-${side}`}>
      <path d="M53 62v28" stroke={sleeve} strokeWidth="12" {...limb} />
      <g className="fore">
        <path d="M53 90l2 23" stroke={sleeve} strokeWidth="9.5" {...limb} />
        <circle cx="55.6" cy="118" r="5.6" fill={side === "near" ? skin : shade} />
        {children}
      </g>
    </g>
  );
}

/** Standing still, he turns round to the reader. */
function Facing({ outfit }: { outfit: Outfit }) {
  const [top, fold] = tops[outfit];
  return (
    <g className="front">
      {[45, 65].map((x) => (
        <g key={x}>
          <path d={`M${x} 108v72`} stroke={x === 45 ? "#34427c" : "#2b376b"} strokeWidth="15" {...limb} />
          <path d={`M${x - 8} 178h16q4 3 2 9h-20q-2-6 2-9z`} fill="#f2f4fb" stroke={ink} strokeWidth="2" />
        </g>
      ))}
      <path d="M50 44h10v12H50z" fill={shade} />
      <path d="M31 68q4-12 24-13 20 1 24 13l-7 24-2 20q-15 5-30 0l-2-20z" fill={top} />
      <path d="M46 55q9 9 18 0" stroke={fold} strokeWidth="2.5" fill="none" />
      <path d="M40 110q15 4 30 0" stroke={ink} strokeWidth="3.5" fill="none" />
      {outfit === "student" && <path d="M41 60l3 40M69 60l-3 40" stroke="#1f9d74" strokeWidth="5" strokeLinecap="round" />}
      {outfit === "engineer" && <><path d="M47 57l8 24 8-24" stroke="#ffd34d" strokeWidth="2" fill="none" /><rect x="49" y="80" width="12" height="15" rx="2" fill="#fff" stroke={ink} strokeWidth="1.4" /></>}
      {outfit === "graduate" && <><path d="M34 92l-9 60q30 9 60 0l-9-60z" fill={top} /><path d="M49 57l2 96M61 57l-2 96" stroke="#ffd34d" strokeWidth="3" /></>}
      {/* both arms turn at the shoulder, so he can wave, cheer, point or give a thumbs up */}
      <g className="arm is-left">
        <path d="M35 66l-5 28 1 22" stroke={top} strokeWidth="11" {...limb} />
        <circle cx="31" cy="121" r="5.6" fill={skin} />
      </g>
      <g className="arm is-right">
        <path d="M75 66l5 28-1 22" stroke={top} strokeWidth="11" {...limb} />
        <circle cx="79" cy="121" r="5.6" fill={skin} />
        <path className="thumb" d="M80 120h10" stroke={skin} strokeWidth="5" {...limb} />
        <path className="finger" d="M79 123v11" stroke={skin} strokeWidth="4" {...limb} />
      </g>
      <g transform="translate(55 28)">
        <ellipse cx="-15" cy="2" rx="3" ry="4.5" fill={skin} /><ellipse cx="15" cy="2" rx="3" ry="4.5" fill={skin} />
        <path d="M-14-6q0-15 14-15t14 15l-1 10q-2 13-13 14-11-1-13-14z" fill={skin} />
        <path className="beard" d="M-13 3q4 8 8 6 5-4 10 0 4 2 8-6-1 18-13 19-12-1-13-19z" fill={hair} />
        <path d="M-16-2q-4-22 14-23 21-2 19 20-2-8-6-10-10 6-23 2-3 4-4 11z" fill={hair} />
        <path d="M-10-6q4-2 7 0M3-6q4-2 7 0" stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />
        <g className="eyes"><circle cx="-6.5" cy="-1" r="2" fill={hair} /><circle cx="6.5" cy="-1" r="2" fill={hair} /></g>
        <path d="M0 0l-2 7h3" stroke={shade} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path className="smile" d="M-5 11q5 4 10 0" stroke="#7d3f34" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path className="shout" d="M-6 10q6 12 12 0z" fill="#5b1f1a" />
      </g>
      {/* the cap he throws when a degree is done */}
      {outfit === "student" && <g className="toss"><path d="M31 6 55-3 79 6 55 15z" fill={ink} /><path d="M76 7v14" stroke="#ffd34d" strokeWidth="2.5" /><circle cx="76" cy="23" r="3" fill="#ffd34d" /></g>}
      {outfit === "graduate" && <g><path d="M27 8 55-2 83 8 55 18z" fill={ink} /><path d="M42 13v7q13 5 26 0v-7" fill="#1b2250" /><path d="M80 9v18" stroke="#ffd34d" strokeWidth="2.5" /><circle cx="80" cy="29" r="3.5" fill="#ffd34d" /></g>}
    </g>
  );
}

/** The same person on his own, for pages outside the story. */
export function Portrait() {
  return <svg className="portrait" viewBox="0 -8 110 198"><Facing outfit="engineer" /></svg>;
}

export function Traveller({ outfit }: { outfit: Outfit }) {
  const [top, fold] = tops[outfit];
  return (
    <svg className="traveller" viewBox="0 0 110 190">
      <Facing outfit={outfit} />
      <g className="side">
      <Arm side="far" sleeve={fold} />
      <Leg side="far" cloth="#232c55" />
      <Leg side="near" cloth="#34427c" />
      {outfit === "student" && <><rect x="25" y="58" width="24" height="44" rx="11" fill="#1f9d74" stroke={ink} strokeWidth="2.5" /><rect x="28" y="78" width="16" height="18" rx="5" fill="#178360" /></>}
      <path d="M50 42h9l1 14h-11z" fill={shade} />
      {/* shoulders, chest and waist */}
      <path d="M41 66q2-13 13-14 14 0 17 13 2 14-4 25l-2 20q-11 5-23 0l-1-18q-3-12 0-26z" fill={top} />
      <path d="M64 56q8 10 5 26l-4 29q-4 1-7 1 9-27 6-56z" fill={fold} />
      <path d="M42 109q11 4 23 0" stroke={ink} strokeWidth="3.5" fill="none" />
      <path d="M49 53q6 7 12 0" stroke={fold} strokeWidth="2.5" fill="none" />
      {outfit === "student" && <path d="M47 55q-4 16 0 34" stroke="#1f9d74" strokeWidth="4.5" fill="none" strokeLinecap="round" />}
      {outfit === "engineer" && <><path d="M50 55l8 24 4-25" stroke="#ffd34d" strokeWidth="2" fill="none" /><rect x="53" y="78" width="11" height="14" rx="2" fill="#fff" stroke={ink} strokeWidth="1.4" /></>}
      {outfit === "graduate" && <><path d="M41 100q-4 30-8 52 22 7 44 0-6-22-8-52z" fill={top} /><path d="M58 56l-3 96" stroke="#ffd34d" strokeWidth="3" /></>}
      <g transform="translate(55 29)"><Head /></g>
      {outfit === "graduate" && <g><path d="M30 8 55-2 82 8 56 18z" fill={ink} /><path d="M43 12v7q12 5 25 0v-7" fill="#1b2250" /><path d="M79 9v18" stroke="#ffd34d" strokeWidth="2.5" /><circle cx="79" cy="29" r="3.5" fill="#ffd34d" /></g>}
      <Arm side="near" sleeve={top}>
        {outfit === "engineer" && <g><rect x="50" y="112" width="30" height="21" rx="3" fill="#c9d3f0" stroke={ink} strokeWidth="2.5" /><circle cx="65" cy="122" r="3" fill="#8f9bd0" /></g>}
        {outfit === "graduate" && <rect x="44" y="114" width="34" height="10" rx="5" fill="#fff" stroke="#d9283f" strokeWidth="2.5" />}
      </Arm>
      </g>
    </svg>
  );
}

/** Seated with a laptop on a bench, or at a desk. */
export function Seated({ seat }: { seat: "bench" | "desk" }) {
  const desk = seat === "desk";
  const [top, fold] = tops[desk ? "engineer" : "student"];
  const hands = desk ? 124 : 134;
  const arm = `M86 94l12 ${desk ? 30 : 34} 34 ${hands - (desk ? 124 : 128)}`;
  return (
    <svg viewBox="0 0 260 220" className="seated">
      <Seat desk={desk} />
      {/* legs: thigh along the seat, shin down to the floor */}
      <path d="M80 146h54v54" stroke="#232c55" strokeWidth="16" {...limb} />
      <path d="M78 148h64l4 52" stroke="#34427c" strokeWidth="17" {...limb} />
      <path d="M138 196h10q14 2 16 8 0 4-4 4h-23q-3-2 1-12z" fill="#f2f4fb" stroke={ink} strokeWidth="2" />
      <path d="M67 146q-2-38 9-56 5-10 18-8 12 5 9 22l-9 24-2 20z" fill={top} />
      <path d="M92 86q12 8 8 22l-9 24-2 16q-5 1-9 0 14-30 12-62z" fill={fold} />
      <path d="M82 68h10l3 16H81z" fill={shade} />
      <g transform="translate(90 56) rotate(6)"><Head /></g>
      {desk ? <Table /> : <BenchThings />}
      <Laptop x={desk ? 136 : 132} y={desk ? 126 : 136} />
      <g className="typing">
        <path d={arm} stroke={top} strokeWidth="11" {...limb} />
        <circle cx="136" cy={hands} r="5.6" fill={skin} />
      </g>
    </svg>
  );
}
