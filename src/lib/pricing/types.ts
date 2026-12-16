export type ModelPrice = {
  id: string;                    // e.g. "anthropic-sonnet-5-5"
  provider: string;              // "Anthropic"
  name: string;                  // as shown on the pricing page
  tier: "flagship" | "mid" | "small";
  inputPerM: number;             // USD per 1M input tokens
  outputPerM: number;            // USD per 1M output tokens
  cacheWritePerM: number | null; // null = no cache write fee
  cacheReadPerM: number | null;  // null = no caching offered
  batchDiscount: number | null;  // 0.5 = 50% off, null = no batch API
  sourceUrl: string;
  checkedOn: string;             // "2026-12-15"
};