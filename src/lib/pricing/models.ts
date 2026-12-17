import type { ModelPrice } from "./types";

// Date YOU opened the official pages. Change it only if you re-check on another day.
const CHECKED_ON = "2026-12-15";
const CHECKED_ON_2 = "2026-12-16";

// Official pricing pages. Paste the URLs from your browser's address bar.
const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const GOOGLE_URL = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing/";
const GROQ_URL = "https://console.groq.com/docs/models";

// All prices: USD per 1M tokens, standard paid rates, global routing.
// Not included: Fast/Priority modes, regional premiums, tool or grounding fees.
// Assumes prompts under the long-context limits (Haiku 5.5: 100K, OpenAI: 272K).
export const MODELS: ModelPrice[] = [
  // ---------- Anthropic ----------
  // Cache write = 5-minute write. Batch = 50% off input and output.
  {
    id: "anthropic-fable-5-2",
    provider: "Anthropic",
    name: "Claude Fable 5.2",
    tier: "flagship",
    inputPerM: 8,
    outputPerM: 40,
    cacheWritePerM: 10,
    cacheReadPerM: 0.2,
    batchDiscount: 0.5,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "anthropic-sonnet-5-5",
    provider: "Anthropic",
    name: "Claude Sonnet 5.5",
    tier: "mid",
    inputPerM: 2,
    outputPerM: 10,
    cacheWritePerM: 2.5,
    cacheReadPerM: 0.1,
    batchDiscount: 0.5,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "anthropic-haiku-5-5",
    provider: "Anthropic",
    name: "Claude Haiku 5.5",
    tier: "small",
    inputPerM: 0.1,
    outputPerM: 0.5,
    cacheWritePerM: 0.125,
    cacheReadPerM: 0.01,
    batchDiscount: 0.5,
    sourceUrl: ANTHROPIC_URL,
    checkedOn: CHECKED_ON,
  },

  // ---------- OpenAI ----------
  // Cache write = 30-minute write (OpenAI has no 5-minute option).
  // Batch = 50% off standard.
  {
    id: "openai-gpt-6-3-astra",
    provider: "OpenAI",
    name: "GPT-6.3 Astra",
    tier: "flagship",
    inputPerM: 8,
    outputPerM: 40,
    cacheWritePerM: 10,
    cacheReadPerM: 0.4,
    batchDiscount: 0.5,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "openai-gpt-6-2-sol",
    provider: "OpenAI",
    name: "GPT-6.2 Sol",
    tier: "mid",
    inputPerM: 2,
    outputPerM: 10,
    cacheWritePerM: 2.5,
    cacheReadPerM: 0.1,
    batchDiscount: 0.5,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "openai-gpt-6-luna",
    provider: "OpenAI",
    name: "GPT-6 Luna",
    tier: "small",
    inputPerM: 0.1,
    outputPerM: 0.5,
    cacheWritePerM: 0.125,
    cacheReadPerM: 0.01,
    batchDiscount: 0.5,
    sourceUrl: OPENAI_URL,
    checkedOn: CHECKED_ON,
  },

  // ---------- Google Gemini ----------
  // Implicit caching only: no cache write fee today.
  // Gemini 4 cache writes cost 1.25x input from 2027-01-12. Update then.
  // Batch = 50% off standard.
  {
    id: "google-gemini-4-carbon",
    provider: "Google",
    name: "Gemini 4 Carbon",
    tier: "flagship",
    inputPerM: 4,
    outputPerM: 20,
    cacheWritePerM: null,
    cacheReadPerM: 0.2,
    batchDiscount: 0.5,
    sourceUrl: GOOGLE_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "google-gemini-4-neon",
    provider: "Google",
    name: "Gemini 4 Neon",
    tier: "mid",
    inputPerM: 3,
    outputPerM: 15,
    cacheWritePerM: null,
    cacheReadPerM: 0.15,
    batchDiscount: 0.5,
    sourceUrl: GOOGLE_URL,
    checkedOn: CHECKED_ON,
  },
  {
    id: "google-gemini-4-hydrogen",
    provider: "Google",
    name: "Gemini 4 Hydrogen",
    tier: "small",
    inputPerM: 1.5,
    outputPerM: 7.5,
    cacheWritePerM: null,
    cacheReadPerM: 0.075,
    batchDiscount: 0.5,
    sourceUrl: GOOGLE_URL,
    checkedOn: CHECKED_ON,
  },

    // ---------- Mistral ----------
  // Standard rates. Cache write not charged separately (null).
  // Batch 50%: confirm on the Batch tab of the pricing page before release.
  // Cache read is null for Small 4 and Ministral 3B: the pricing table shows "-".
  {
    id: "mistral-large-4",
    provider: "Mistral",
    name: "Mistral Large 4",
    tier: "flagship",
    inputPerM: 0.7,
    outputPerM: 2.1,
    cacheWritePerM: null,
    cacheReadPerM: 0.07,
    batchDiscount: 0.5,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED_ON_2,
  },
  {
    id: "mistral-small-4",
    provider: "Mistral",
    name: "Mistral Small 4",
    tier: "mid",
    inputPerM: 0.15,
    outputPerM: 0.6,
    cacheWritePerM: null,
    cacheReadPerM: null,
    batchDiscount: 0.5,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED_ON_2,
  },
  {
    id: "mistral-ministral-3-3b",
    provider: "Mistral",
    name: "Ministral 3 (3B)",
    tier: "small",
    inputPerM: 0.1,
    outputPerM: 0.1,
    cacheWritePerM: null,
    cacheReadPerM: null,
    batchDiscount: 0.5,
    sourceUrl: MISTRAL_URL,
    checkedOn: CHECKED_ON_2,
  },

  // ---------- DeepSeek ----------
  // PEAK prices (worst case). Off-peak is half. No batch rate published (null).
  // DeepSeek lists only two models, so there is no small tier.
  {
    id: "deepseek-v4-pro",
    provider: "DeepSeek",
    name: "DeepSeek V4 Pro",
    tier: "flagship",
    inputPerM: 1.32,
    outputPerM: 3.96,
    cacheWritePerM: null,
    cacheReadPerM: 0.044,
    batchDiscount: null,
    sourceUrl: DEEPSEEK_URL,
    checkedOn: CHECKED_ON_2,
  },
  {
    id: "deepseek-flash",
    provider: "DeepSeek",
    name: "DeepSeek Flash",
    tier: "mid",
    inputPerM: 0.3,
    outputPerM: 1.2,
    cacheWritePerM: null,
    cacheReadPerM: 0.006,
    batchDiscount: null,
    sourceUrl: DEEPSEEK_URL,
    checkedOn: CHECKED_ON_2,
  },

  // ---------- Groq (open-weight models served by Groq) ----------
  // Caching is automatic with no fee. Batch is 50% but does not stack with caching.
  // TODO: add Groq's smallest model after checking Groq's own page.
  {
    id: "groq-gpt-oss-120b",
    provider: "Groq",
    name: "GPT OSS 120B (Groq)",
    tier: "flagship",
    inputPerM: 0.33,
    outputPerM: 0.71,
    cacheWritePerM: null,
    cacheReadPerM: 0.165, // GPT OSS 120B: 50% of input,
    batchDiscount: 0.5,
    sourceUrl: GROQ_URL,
    checkedOn: CHECKED_ON_2,
  },
  {
    id: "groq-gpt-oss-20b",
    provider: "Groq",
    name: "GPT OSS 20B (Groq)",
    tier: "mid",
    inputPerM: 0.17,
    outputPerM: 0.36,
    cacheWritePerM: null,
    cacheReadPerM: 0.085, // GPT OSS 20B: 50% of input
    batchDiscount: 0.5,
    sourceUrl: GROQ_URL,
    checkedOn: CHECKED_ON_2,
  },
];

export function getModelById(id: string): ModelPrice | undefined {
  return MODELS.find((m) => m.id === id);
}