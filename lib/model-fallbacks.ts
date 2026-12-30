export type ModelProvider = "gemini" | "groq" | "openrouter" | "bazaarlink" | "nvidia";

// Keep fallback selection server-side. Gemini is the only model fallback chain;
// the other providers remain provider-level failovers and use their configured model.
const fallbackModels: Record<ModelProvider, readonly string[]> = {
  gemini: ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.1-flash-lite"],
  groq: [],
  openrouter: [],
  bazaarlink: [],
  nvidia: [],
};

export function modelCandidates(provider: ModelProvider, configured?: string) {
  return [...new Set([configured, ...fallbackModels[provider]].filter((model): model is string => Boolean(model?.trim())))];
}
