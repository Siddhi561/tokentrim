import { getModelById } from "../pricing/models";
import type { WorkloadLine } from "./types";

const MILLION = 1_000_000;

// Assumption: share of repeated tokens that are cache reads. The rest are writes.
export const CACHE_HIT_RATE = 0.9;

// Step 3: monthly saving from caching the repeated prefix on the given model.
export function cachingSaving(line: WorkloadLine, modelId: string): number {
  const model = getModelById(modelId);
  if (!model) {
    throw new Error(`Unknown model id: ${modelId}`);
  }
  // No cache read price means the provider offers no caching.
  if (model.cacheReadPerM === null) return 0;

  const share = Math.min(1, Math.max(0, line.repeatedPrefixShare));
  const repeatedTokens = line.requestsPerMonth * line.inputTokens * share;
  const readTokens = repeatedTokens * CACHE_HIT_RATE;
  const writeTokens = repeatedTokens - readTokens;

  // No write fee means write tokens are billed as normal input.
  const writePrice = model.cacheWritePerM ?? model.inputPerM;

  const withoutCaching = (repeatedTokens / MILLION) * model.inputPerM;
  const withCaching =
    (readTokens / MILLION) * model.cacheReadPerM +
    (writeTokens / MILLION) * writePrice;

  // Never report a negative saving. If caching would cost more, it is not recommended.
  return Math.max(0, withoutCaching - withCaching);
}

// What the repeated part of the input costs after caching, per month.
export function cachedPrefixCost(line: WorkloadLine, modelId: string): number {
  const model = getModelById(modelId);
  if (!model) {
    throw new Error(`Unknown model id: ${modelId}`);
  }
  const share = Math.min(1, Math.max(0, line.repeatedPrefixShare));
  const repeatedTokens = line.requestsPerMonth * line.inputTokens * share;
  const withoutCaching = (repeatedTokens / MILLION) * model.inputPerM;
  return withoutCaching - cachingSaving(line, modelId);
}