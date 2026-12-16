import type { QualityNeed, TaskType } from "./types";

// 1 = frontier, 2 = strong, 3 = light.
// A task missing from a model means "not suitable for this task".
export type QualityTier = 1 | 2 | 3;
type TierMap = Partial<Record<TaskType, QualityTier>>;

// PROVISIONAL placements. Every cell needs a public source before submission.
// Only "small models are fine for classification" is backed so far, by
// Anthropic's own description of Haiku 5.5 on its pricing page.
const FLAGSHIP: TierMap = {
  chat: 1, classification: 1, summarisation: 1, code: 1, rag: 1, agentic: 1,
};
const MID: TierMap = {
  chat: 2, classification: 1, summarisation: 2, code: 2, rag: 2, agentic: 2,
};
const SMALL: TierMap = {
  chat: 3, classification: 1, summarisation: 3, rag: 3,
  // code and agentic left out on purpose: small models are not suitable
};

export const MODEL_TIERS: Record<string, TierMap> = {
  "anthropic-fable-5-2": FLAGSHIP,
  "anthropic-sonnet-5-5": MID,
  "anthropic-haiku-5-5": SMALL,
  "openai-gpt-6-3-astra": FLAGSHIP,
  "openai-gpt-6-2-sol": MID,
  "openai-gpt-6-luna": SMALL,
  "google-gemini-4-carbon": FLAGSHIP,
  "google-gemini-4-neon": MID,
  "google-gemini-4-hydrogen": SMALL,
};

export function allowedTiers(quality: QualityNeed): QualityTier[] {
  if (quality === "frontier") return [1];
  if (quality === "good_enough") return [1, 2];
  return [1, 2, 3];
}