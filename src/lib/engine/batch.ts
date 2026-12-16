import { getModelById } from "../pricing/models";
import { costOnModel } from "./baseline";
import { cachedPrefixCost, cachingSaving } from "./caching";
import type { WorkloadLine } from "./types";

// Providers whose pricing page says batch and caching discounts stack.
const BATCH_STACKS_WITH_CACHE = new Set(["Anthropic"]);

// Step 4: monthly saving from sending the waiting share of traffic through batch.
export function batchSaving(line: WorkloadLine, modelId: string): number {
  const model = getModelById(modelId);
  if (!model) {
    throw new Error(`Unknown model id: ${modelId}`);
  }
  // No batch API means no saving.
  if (model.batchDiscount === null) return 0;

  const share = Math.min(1, Math.max(0, line.batchableShare));
  const costAfterCaching = costOnModel(line, modelId) - cachingSaving(line, modelId);

  // Where stacking is not confirmed, leave the cached part out of the discount.
  const discountable = BATCH_STACKS_WITH_CACHE.has(model.provider)
    ? costAfterCaching
    : costAfterCaching - cachedPrefixCost(line, modelId);

  return discountable * share * model.batchDiscount;
}