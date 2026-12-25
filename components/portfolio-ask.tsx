"use client";

export function ReddyHoverAction({ scope, question, label = "Ask Reddy" }: { scope: string; question?: string; label?: string }) {
  const prompt = question || `Explain ${scope} in plain language, highlight the most important evidence, and suggest what I should explore next.`;
  return <button className="reddy-premium-hover-action" type="button" aria-label={`${label}: ${scope}`} onClick={(event) => { event.stopPropagation(); window.dispatchEvent(new CustomEvent("reddy:copilot", { detail: { question: prompt } })); }}><span>{label === "Ask Reddy" ? <>Ask <em>Reddy</em></> : label}</span></button>;
}
