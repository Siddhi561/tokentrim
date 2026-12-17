import { MODELS } from "../pricing/models";
import { baselineCost, costOnModel } from "./baseline";
import { tierFor } from "./tiers";
import type { TaskType, WorkloadLine } from "./types";

// ASSUMPTION: share of requests easy enough for a cheaper model.
// Judgment, not a measurement. Explained in ARCHITECTURE.md.
export const ROUTING_SHARE: Record<TaskType, number> = {
  classification: 0.7,
  chat: 0.4,
  summarisation: 0.4,
  rag: 0.3,
  code: 0.15,
  agentic: 0.1,
};

export type RoutingPlan = {
  targetModelId: string; // where the easy share goes
  share: number;         // 0 to 1
  saving: number;        // monthly saving at list price
};

// Step 2 (alternative to downgrade): send the easy share to a cheaper model.
// Decision B: use the strongest non-frontier tier that has any model
// (tier 2 before tier 3), then take the cheapest model in that tier.
export function routingPlan(line: WorkloadLine): RoutingPlan | null {
  const current = baselineCost(line);

  const candidates: { id: string; tier: number; cost: number }[] = [];
  for (const model of MODELS) {
    const tier = tierFor(model.id, line.taskType);
    if (tier === undefined || tier === 1) continue; // no evidence, or frontier
    candidates.push({ id: model.id, tier, cost: costOnModel(line, model.id) });
  }
  if (candidates.length === 0) return null;

  const bestTier = Math.min(...candidates.map((c) => c.tier));
  const best = candidates
    .filter((c) => c.tier === bestTier)
    .sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id))[0];

  if (best.cost >= current) return null;

  const share = ROUTING_SHARE[line.taskType];
  return {
    targetModelId: best.id,
    share,
    saving: share * (current - best.cost),
  };
}