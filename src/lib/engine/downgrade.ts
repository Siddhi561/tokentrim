import { MODELS } from "../pricing/models";
import { baselineCost, costOnModel } from "./baseline";
import { MODEL_TIERS, allowedTiers, type QualityTier } from "./tiers";
import type { WorkloadLine } from "./types";

export type ModelOption = { modelId: string; tier: QualityTier; cost: number };
export type Downgrade = { option: ModelOption; saving: number };

// All models allowed for this line, cheapest first.
export function rankOptions(line: WorkloadLine): ModelOption[] {
  const allowed = allowedTiers(line.quality);
  const options: ModelOption[] = [];

  for (const model of MODELS) {
    const tier = MODEL_TIERS[model.id]?.[line.taskType];
    if (tier === undefined || !allowed.includes(tier)) continue;
    options.push({ modelId: model.id, tier, cost: costOnModel(line, model.id) });
  }

  // Ties: better quality tier first, then model id so the order is stable.
  return options.sort(
    (a, b) => a.cost - b.cost || a.tier - b.tier || a.modelId.localeCompare(b.modelId),
  );
}

// Step 2: the best cheaper model, or null if nothing is cheaper than today.
export function bestDowngrade(line: WorkloadLine): Downgrade | null {
  const current = baselineCost(line);
  const best = rankOptions(line)[0];
  if (!best || best.cost >= current) return null;
  return { option: best, saving: current - best.cost };
}