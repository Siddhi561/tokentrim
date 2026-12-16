import { MODELS } from "../pricing/models";
import { baselineCost, costOnModel } from "./baseline";
import { MODEL_TIERS } from "./tiers";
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
export function routingPlan(line: WorkloadLine): RoutingPlan | null {
  const current = baselineCost(line);
  let best: { id: string; cost: number } | null = null;

  for (const model of MODELS) {
    const tier = MODEL_TIERS[model.id]?.[line.taskType];
    // Skip models not suitable for this task, and frontier-tier models.
    if (tier === undefined || tier === 1) continue;
    const cost = costOnModel(line, model.id);
    if (best === null || cost < best.cost) best = { id: model.id, cost };
  }

  if (best === null || best.cost >= current) return null;

  const share = ROUTING_SHARE[line.taskType];
  return {
    targetModelId: best.id,
    share,
    saving: share * (current - best.cost),
  };
}