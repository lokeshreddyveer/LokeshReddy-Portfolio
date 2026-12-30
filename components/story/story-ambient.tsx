// Life going on around him: traffic in the near lane and a few people on the pavement.

const Car = ({ tone }: { tone: string }) => (
  <svg viewBox="0 0 90 40">
    <path d="M3 30q-2-12 10-14l12-1 10-11q3-3 9-3h16q6 0 9 4l8 10 8 2q5 2 3 13z" fill={tone} />
    <path d="M30 15l8-8h9v8zM52 7h8q4 0 6 3l4 5H52z" fill="#dff1ff" />
    {[20, 68].map((x) => <g key={x}><circle cx={x} cy="30" r="9" fill="#10183d" /><circle cx={x} cy="30" r="3.5" fill="#c6cde6" /></g>)}
  </svg>
);

const Person = ({ top }: { top: string }) => (
  <svg viewBox="0 0 30 70">
    <circle cx="15" cy="10" r="8" fill="#b57a55" /><path d="M7 9q0-9 9-8t7 9q-5-5-16-1z" fill="#1b1210" />
    <path d="M8 21q7-5 14 0l2 22H6z" fill={top} />
    <g className="legs" stroke="#2b376b" strokeWidth="5" strokeLinecap="round"><path d="M12 43v23" /><path d="M18 43v23" /></g>
  </svg>
);

export default function Ambient() {
  return (
    <div className="story-ambient" aria-hidden="true">
      <span className="passer is-one"><Person top="#19a074" /></span>
      <span className="passer is-two"><Person top="#7a4fd0" /></span>
      <span className="traffic is-one"><Car tone="#ffb400" /></span>
      <span className="traffic is-two"><Car tone="#19a0a0" /></span>
    </div>
  );
}
