import type { QualityNeed, TaskType } from "./types";

// 1 = frontier, 2 = strong, 3 = light.
export type QualityTier = 1 | 2 | 3;
// exact = score on this exact model, inferred = sibling version (flagships only),
// judgment = no benchmark, reasoned from provider docs or a proxy task.
export type Basis = "exact" | "inferred" | "judgment";
type Placement = { tier: QualityTier; basis: Basis };
type TierMap = Partial<Record<TaskType, Placement>>;

const p = (tier: QualityTier, basis: Basis): Placement => ({ tier, basis });

// Scores and sources are written up in MODEL_TIERS.md.
// A task missing from a model means "no evidence, never recommended".
export const MODEL_TIERS: Record<string, TierMap> = {
  "anthropic-fable-5-2": {
    chat: p(1, "exact"), summarisation: p(1, "judgment"), rag: p(1, "judgment"),
    code: p(1, "inferred"), agentic: p(1, "exact"), classification: p(1, "judgment"),
  },
  "anthropic-sonnet-5-5": {
    chat: p(2, "exact"), summarisation: p(2, "judgment"), rag: p(2, "judgment"),
    code: p(2, "exact"), agentic: p(2, "exact"), classification: p(1, "judgment"),
  },
  "anthropic-haiku-5-5": {
    classification: p(1, "exact"), code: p(3, "exact"), agentic: p(3, "exact"),
  },
  "openai-gpt-6-3-astra": {
    chat: p(1, "exact"), summarisation: p(1, "judgment"), rag: p(1, "judgment"),
    code: p(1, "inferred"), agentic: p(1, "exact"), classification: p(1, "judgment"),
  },
  "openai-gpt-6-2-sol": {
    classification: p(1, "judgment"),
  },
  "openai-gpt-6-luna": {},
  "google-gemini-4-carbon": {
    chat: p(1, "exact"), summarisation: p(1, "judgment"), rag: p(1, "judgment"),
    agentic: p(1, "exact"), classification: p(1, "judgment"),
  },
  "google-gemini-4-neon": {
    chat: p(1, "exact"), summarisation: p(1, "judgment"), rag: p(1, "judgment"),
    agentic: p(1, "exact"), classification: p(1, "judgment"),
  },
  "google-gemini-4-hydrogen": {
    chat: p(2, "exact"), summarisation: p(2, "judgment"), rag: p(2, "judgment"),
    agentic: p(2, "exact"),
  },
  "deepseek-v4-pro": {
    chat: p(2, "exact"), summarisation: p(2, "judgment"), rag: p(2, "judgment"),
    agentic: p(3, "exact"),
  },
  "deepseek-flash": {},
  "mistral-large-4": {},
  "mistral-small-4": {},
  "mistral-ministral-3-3b": {},
  "groq-gpt-oss-120b": {
    chat: p(3, "exact"), summarisation: p(3, "judgment"), rag: p(3, "judgment"),
  },
  "groq-gpt-oss-20b": {
    chat: p(3, "exact"), summarisation: p(3, "judgment"), rag: p(3, "judgment"),
  },
};

export function tierFor(modelId: string, task: TaskType): QualityTier | undefined {
  return MODEL_TIERS[modelId]?.[task]?.tier;
}

export function allowedTiers(quality: QualityNeed): QualityTier[] {
  if (quality === "frontier") return [1];
  if (quality === "good_enough") return [1, 2];
  return [1, 2, 3];
}
export function basisFor(modelId: string, task: TaskType): Basis | undefined {
  return MODEL_TIERS[modelId]?.[task]?.basis;
}