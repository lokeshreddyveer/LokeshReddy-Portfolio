import type { Chapter } from "./story-chapters";

const ink = "#10183d";
const PLANE = 480;
const DOOR = 330; // where the door sits, measured from the tail

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (t: number, from: number, to: number) => {
  const v = clamp((t - from) / (to - from));
  return v * v * (3 - 2 * v);
};

export type Flight = { el: HTMLElement; body: HTMLElement; banner: HTMLElement; cloud: HTMLElement; stairs: SVGElement; wheels: SVGElement };

/**
 * One trip, as a function of how far the story has got through it: the plane waits,
 * the traveller boards, it climbs, crosses, lands and lets them off.
 */
export function fly({ el, body, banner, cloud, stairs, wheels }: Flight, walker: HTMLElement, t: number, width: number, height: number, feet: number) {
  if (t <= 0 || t >= 1) {
    el.hidden = true;
    return false;
  }
  el.hidden = false;
  const size = Math.min(1, width / 640);
  const gate = feet - DOOR * size;
  const middle = width / 2 - (PLANE * size) / 2;
  const up = ramp(t, 0.32, 0.47);
  const down = ramp(t, 0.66, 0.81);
  const air = up - down;
  const aboard = ramp(t, 0.23, 0.3) - ramp(t, 0.83, 0.9);
  const x = gate + (1 - clamp(t / 0.22)) * width * 0.9 + air * (middle - gate) - ramp(t, 0.92, 1) * (width + PLANE);
  const tilt = -13 * Math.sin(Math.PI * up) + 8 * Math.sin(Math.PI * down);
  const title = ramp(t, 0.38, 0.46) - ramp(t, 0.68, 0.76);

  body.style.transform = `translate3d(${x.toFixed(1)}px,${(-air * height * 0.38).toFixed(1)}px,0) rotate(${tilt.toFixed(1)}deg) scale(${size.toFixed(3)})`;
  banner.style.opacity = title.toFixed(2);
  banner.style.visibility = title > 0.02 ? "" : "hidden";
  banner.style.transform = `translate3d(0,${((1 - title) * 24).toFixed(1)}px,0)`;
  cloud.style.opacity = air.toFixed(2);
  stairs.style.opacity = (1 - ramp(t, 0.29, 0.32) + ramp(t, 0.81, 0.84)).toFixed(2);
  wheels.style.opacity = String(clamp(1 - air * 3));
  const inside = String(aboard > 0.6);
  if (el.dataset.aboard !== inside) el.dataset.aboard = inside;

  if (aboard <= 0) return false;
  walker.style.opacity = String(1 - aboard);
  walker.style.translate = `0 ${-aboard * 74 * size}px`;
  walker.style.scale = String(1 - aboard * 0.45);
  return true;
}

export function Airliner({ chapter }: { chapter: Chapter }) {
  return (
    <div className="airliner" data-flight={chapter.id} hidden>
      <div className="airliner-clouds" />
      <div className="airliner-banner">
        <p className="quote">{chapter.quote}</p>
        <span>{chapter.route}</span>
      </div>
      <div className="airliner-body">
        <svg viewBox="0 0 480 220" width={PLANE} height="220">
          <g className="stairs">
            <path d="M286 214l44-70h22l-32 70z" fill="#c9d3f0" stroke={ink} strokeWidth="2.5" />
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${292 + i * 9} ${204 - i * 14}h24`} stroke="#5a6288" strokeWidth="4" />)}
            <path d="M286 200l44-66" stroke={ink} strokeWidth="3" />
          </g>
          {/* far wing and engine */}
          <path d="M232 92 196 52h24l74 40z" fill="#1d3a9c" stroke={ink} strokeWidth="2.5" />
          <g className="wheels">
            <path d="M188 150v46M396 150v46" stroke="#8b94b8" strokeWidth="6" />
            {[176, 200, 396].map((x) => <g key={x}><circle cx={x} cy="200" r="13" fill="#171c33" /><circle cx={x} cy="200" r="5" fill="#c9d3f0" /></g>)}
          </g>
          {/* tail fin and tailplane */}
          <path d="M26 100 4 18q-1-4 4-4h34q5 0 9 5l60 77z" fill="#d7263f" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M14 34h38l12 16H18z" fill="#fff" opacity=".85" />
          <path d="M30 118 2 134q-3 4 3 5h24l48-18z" fill="#2f57d8" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          {/* fuselage */}
          <path d="M18 112q6-28 62-30l292-2q52 2 86 32 14 12 10 22-6 14-50 20-20 4-60 4H104q-36-2-62-14-24-12-24-32z" fill="#fdfdff" stroke={ink} strokeWidth="3" />
          <path d="M26 132q20 18 78 20h254q64-2 102-16-6 14-50 20-20 4-60 4H104q-52-4-78-28z" fill="#dbe2f6" />
          <path d="M20 122q120 8 250 6t198-2" stroke="#2f57d8" strokeWidth="7" fill="none" />
          <path d="M22 130q120 7 248 5t196-2" stroke="#d7263f" strokeWidth="2.5" fill="none" />
          <path d="M84 87h286" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          {/* cockpit, windows and doors */}
          <path d="M414 92q24 6 38 20l-30 1q-8-6-8-21z" fill="#25325f" />
          <path d="M420 97l12 13" stroke="#9fd6ff" strokeWidth="3" />
          {Array.from({ length: 13 }, (_, i) => 90 + i * 17).map((x) => <rect key={x} x={x} y="99" width="10" height="15" rx="5" fill="#8fd0ff" stroke={ink} strokeWidth="1.8" />)}
          <rect x="318" y="94" width="24" height="50" rx="7" fill="#eef2ff" stroke={ink} strokeWidth="2.5" /><circle cx="330" cy="108" r="5" fill="#8fd0ff" stroke={ink} strokeWidth="1.5" />
          <rect x="382" y="96" width="18" height="40" rx="6" fill="none" stroke="#8b94b8" strokeWidth="2" />
          <g className="passenger">
            <circle cx="265" cy="107" r="4.6" fill="#c68a62" />
            <path d="M260 105q0-6 6-6 5 1 4 5z" fill="#1b1210" />
          </g>
          {/* near wing, winglet and engine */}
          <path d="M204 134 126 196q-4 5 2 7h40l120-68z" fill="#2f57d8" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
          <path d="M132 199 120 178h12l14 16z" fill="#d7263f" stroke={ink} strokeWidth="2" />
          <path d="M210 140 150 188" stroke="#8fabff" strokeWidth="4" strokeLinecap="round" />
          <path d="M184 154h66q14 14 0 28h-66q-12-14 0-28z" fill="#e6ebfb" stroke={ink} strokeWidth="3" />
          <ellipse cx="250" cy="168" rx="8" ry="14" fill="#25325f" stroke={ink} strokeWidth="2.5" /><circle cx="250" cy="168" r="4" fill="#9aa3c7" />
          <path d="M190 160h46" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
