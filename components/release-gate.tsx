"use client";

import { useState } from "react";

const results = [
  ["Citation checks", 96],
  ["Task suite", 91],
  ["Refusal tests", 88],
  ["Latency budget", 94],
] as const;

export default function ReleaseGate() {
  const [bar, setBar] = useState(85);
  const failing = results.filter(([, score]) => score < bar);

  return (
    <figure className="gate">
      <label htmlFor="gate-bar">Minimum score to release: <strong>{bar}%</strong></label>
      <input id="gate-bar" type="range" min={70} max={99} value={bar} onChange={(event) => setBar(Number(event.target.value))} />
      <ul>
        {results.map(([name, score]) => (
          <li key={name} className={score < bar ? "fail" : ""}>
            <span>{name}</span>
            <i style={{ "--score": `${score}%`, "--bar": `${bar}%` } as React.CSSProperties} />
            <b>{score}%</b>
          </li>
        ))}
      </ul>
      <output className={failing.length ? "fail" : ""}>
        {failing.length ? `Hold the release. Below the minimum: ${failing.map(([name]) => name.toLowerCase()).join(", ")}.` : "Ready to release. Every check passes."}
      </output>
      <figcaption>Example scores, not real results.</figcaption>
    </figure>
  );
}
