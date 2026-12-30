export type Prop = "lens" | "book" | "wave" | "flag" | "letter";

const props: Record<Prop, React.ReactNode> = {
  lens: <><circle cx="80" cy="70" r="11" fill="#bfe4ff" fillOpacity=".8" stroke="#10183d" strokeWidth="5" /><path d="M72 79 60 90" stroke="#10183d" strokeWidth="6" strokeLinecap="round" /></>,
  book: <><path d="M56 70q12-8 22 0 10-8 18 0v20q-8-7-18 0-10-7-22 0z" fill="#fff" stroke="#10183d" strokeWidth="3" /><path d="M78 70v20" stroke="#10183d" strokeWidth="3" /></>,
  wave: <g className="waving"><path d="M70 74 86 48" stroke="#1d42d6" strokeWidth="10" strokeLinecap="round" /><circle cx="88" cy="45" r="7" fill="#fff" stroke="#10183d" strokeWidth="2" /></g>,
  flag: <><path d="M80 90V36" stroke="#10183d" strokeWidth="4" strokeLinecap="round" /><path d="M82 38h14l-5 8 5 8H82z" fill="#19c58b" /></>,
  letter: <><path d="M58 70h34v24H58z" fill="#fff" stroke="#10183d" strokeWidth="3" /><path d="m58 70 17 14 17-14" fill="none" stroke="#10183d" strokeWidth="3" /></>,
};

export default function Robot({ className = "", holding }: { className?: string; holding?: Prop }) {
  return (
    <svg className={`robot ${className}`} viewBox="0 0 96 120" aria-hidden="true">
      <g className="leg leg-back">
        <rect x="32" y="88" width="12" height="24" rx="5" fill="#1b2a66" />
        <rect x="28" y="106" width="22" height="12" rx="6" fill="#10183d" />
      </g>
      <g className="leg leg-front">
        <rect x="52" y="88" width="12" height="24" rx="5" fill="#2440b8" />
        <rect x="50" y="106" width="22" height="12" rx="6" fill="#17245c" />
      </g>
      <g className="torso">
        <rect x="14" y="58" width="18" height="30" rx="7" fill="#ffb400" />
        <rect x="24" y="56" width="50" height="38" rx="14" fill="#2f5bff" />
        <circle cx="56" cy="74" r="7" fill="#fff" />
        <circle cx="56" cy="74" r="3" fill="#19c58b" />
        <rect className="arm" x="36" y="64" width="11" height="28" rx="5.5" fill="#1d42d6" />
        <rect x="45" y="8" width="4" height="14" fill="#10183d" />
        <circle className="bulb" cx="47" cy="7" r="6" fill="#ff5d5d" />
        <rect x="18" y="18" width="62" height="42" rx="18" fill="#fff" />
        <rect x="34" y="27" width="42" height="23" rx="11" fill="#10183d" />
        <g className="eyes" fill="#7df0ff">
          <circle cx="49" cy="38" r="4.5" />
          <circle cx="64" cy="38" r="4.5" />
        </g>
        {holding && props[holding]}
      </g>
    </svg>
  );
}
