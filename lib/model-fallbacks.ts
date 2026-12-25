export type ModelProvider = "gemini" | "groq" | "openrouter" | "bazaarlink" | "nvidia";

// Keep fallback selection server-side. Gemini is the only model fallback chain;
// the other providers remain provider-level failovers and use their configured model.
const fallbackModels: Record<ModelProvider, readonly string[]> = {
  gemini: ["gemini-2.5-flash-lite", "gemini-2.5-flash", "gemini-2.0-flash-lite", "gemini-2.0-flash"],
  groq: [],
  openrouter: [],
  bazaarlink: [],
  nvidia: [],
};

export function modelCandidates(provider: ModelProvider, configured?: string) {
  return [...new Set([configured, ...fallbackModels[provider]].filter((model): model is string => Boolean(model?.trim())))];
}
