"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  { name: "Ask", title: "A question arrives", text: "It is treated as untrusted. Safety checks read it before anything else does.", note: "Questions, documents, tools and answers are each checked separately." },
  { name: "Retrieve", title: "Search before answering", text: "Search by meaning and by exact words, limited to what this person is allowed to see.", note: "Exact matching catches acronyms and ID numbers that meaning-based search misses." },
  { name: "Rerank", title: "Put the best evidence first", text: "A second model scores each passage against the question and reorders them. Weak matches are dropped.", note: "Search finds candidates; this step decides which ones to use." },
  { name: "Generate", title: "Answer from the evidence", text: "The answer is written from those passages only, and each claim points back to one.", note: "Sources are part of the answer itself." },
  { name: "Check", title: "Check, or decline", text: "Citations and format are checked. If the evidence is too thin, the system says so or passes the question to a person.", note: "Tick “Make the evidence weak” to see that happen." },
] as const;

const passages = [
  { id: "A", label: "Policy section on the exact topic", score: 0.91 },
  { id: "B", label: "Older memo, related wording", score: 0.42 },
  { id: "C", label: "Procedure that cites the policy", score: 0.78 },
  { id: "D", label: "Same acronym, different team", score: 0.18 },
] as const;

export default function AnswerWalkthrough() {
  const [step, setStep] = useState(0);
  const [weak, setWeak] = useState(false);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setStep(Number((entry.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-55% 0px -40% 0px" },
    );
    list.current?.querySelectorAll("li").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const ranked = step >= 2 ? [...passages].sort((a, b) => b.score - a.score) : [...passages];

  return (
    <div className="lesson">
      <figure className="lesson-figure" aria-label="How a grounded answer is produced">
        <ol className="lesson-track">
          {steps.map((item, index) => (
            <li key={item.name} className={index < step ? "done" : index === step ? "now" : ""}>{item.name}</li>
          ))}
        </ol>
        <p className="lesson-question">“What does the policy require before approval?”</p>
        <ul className="lesson-passages">
          {passages.map((passage) => {
            const position = ranked.findIndex((item) => item.id === passage.id);
            const kept = !weak && passage.score > 0.5;
            return (
              <li key={passage.id} className={[step >= 1 && "found", step >= 2 && !kept && "dropped"].filter(Boolean).join(" ")} style={{ translate: `0 ${position * 100}%` }}>
                <b>{passage.id}</b>
                <span>{passage.label}</span>
                <em>{step >= 2 ? (weak ? passage.score / 3 : passage.score).toFixed(2) : ""}</em>
              </li>
            );
          })}
        </ul>
        <div className={`lesson-answer${step >= 3 ? " shown" : ""}`}>
          {weak ? (
            <p>Not enough evidence to answer. Sending this to a reviewer.</p>
          ) : (
            <p>Approval needs a documented review first.<sup>A</sup> The procedure names who signs it.<sup>C</sup></p>
          )}
          {step >= 4 && <strong className={weak ? "stamp held" : "stamp"}>{weak ? "Held" : "Verified"}</strong>}
        </div>
        <label className="lesson-switch">
          <input type="checkbox" checked={weak} onChange={(event) => setWeak(event.target.checked)} />
          Make the evidence weak
        </label>
        <figcaption>Illustrative example. No real documents or scores.</figcaption>
      </figure>
      <ol className="lesson-steps" ref={list}>
        {steps.map((item, index) => (
          <li key={item.name} data-step={index} className={index === step ? "now" : ""}>
            <p className="kicker">Step {index + 1}</p>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <aside>{item.note}</aside>
          </li>
        ))}
      </ol>
    </div>
  );
}
