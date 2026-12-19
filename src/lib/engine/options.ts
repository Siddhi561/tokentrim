import { getModelById } from "../pricing/models";
import type { LineResult } from "./analyze";
import { baselineCost, costOnModel } from "./baseline";
import { rankOptions } from "./downgrade";
import { basisFor, tierFor, type Basis, type QualityTier } from "./tiers";
import type { TaskType, WorkloadLine } from "./types";

export const TIER_LABEL: Record<QualityTier, string> = {
  1: "Frontier",
  2: "Strong",
  3: "Light",
};

const TASK_LABEL: Record<TaskType, string> = {
  chat: "chat",
  classification: "classification",
  summarisation: "summarisation",
  code: "code generation",
  rag: "RAG",
  agentic: "agentic tasks",
};

const BASIS_TEXT: Record<Basis, string> = {
  exact: "backed by a leaderboard score",
  inferred: "inferred from a sibling model's score",
  judgment: "a judgment call",
};

export type OptionView = {
  modelId: string;
  name: string;
  provider: string;
  cost: number; // monthly list price for this line's traffic
  tier: QualityTier | null;
  basis: Basis | null;
  isCurrent: boolean;
  tradeoff: string;
};

function pct(a: number, b: number): number {
  return b <= 0 ? 0 : Math.round((Math.abs(a - b) / b) * 100);
}

function tradeoffText(
  cost: number,
  currentCost: number,
  tier: QualityTier | null,
  currentTier: QualityTier | null,
  basis: Basis | null,
): string {
  const parts: string[] = [];
  if (cost < currentCost) parts.push(`${pct(cost, currentCost)}% cheaper than today`);
  else if (cost > currentCost) parts.push(`${pct(cost, currentCost)}% more than today`);
  else parts.push("Same price as today");

  if (tier !== null && currentTier !== null) {
    if (tier < currentTier) parts.push("stronger quality tier than your model");
    else if (tier === currentTier) parts.push("same quality tier");
    else parts.push("lighter quality tier, so test it on your own prompts");
  } else if (tier !== null) {
    parts.push("your current model has no quality placement for this task");
  }

  if (basis === "judgment") parts.push("tier is a judgment call");
  else if (basis === "inferred") parts.push("tier inferred from a sibling model's score");

  return parts.join(". ") + ".";
}

// Your model today, then up to three alternatives, cheapest first.
export function topOptions(line: WorkloadLine): OptionView[] {
  const currentCost = baselineCost(line);
  const currentTier = tierFor(line.modelId, line.taskType) ?? null;
  const current = getModelById(line.modelId);
  const rows: OptionView[] = [];

  if (current) {
    rows.push({
      modelId: current.id,
      name: current.name,
      provider: current.provider,
      cost: currentCost,
      tier: currentTier,
      basis: basisFor(current.id, line.taskType) ?? null,
      isCurrent: true,
      tradeoff: "Your model today.",
    });
  }

  const alternatives = rankOptions(line)
    .filter((o) => o.modelId !== line.modelId)
    .slice(0, 3);

  for (const o of alternatives) {
    const model = getModelById(o.modelId);
    if (!model) continue;
    const basis = basisFor(o.modelId, line.taskType) ?? null;
    rows.push({
      modelId: o.modelId,
      name: model.name,
      provider: model.provider,
      cost: o.cost,
      tier: o.tier,
      basis,
      isCurrent: false,
      tradeoff: tradeoffText(o.cost, currentCost, o.tier, currentTier, basis),
    });
  }
  return rows;
}

// One plain sentence on why this line's recommendation is what it is.
export function explainLine(line: WorkloadLine, r: LineResult): string {
  const from = getModelById(line.modelId)?.name ?? line.modelId;
  const to = r.targetModelId ? (getModelById(r.targetModelId)?.name ?? r.targetModelId) : null;
  const task = TASK_LABEL[line.taskType];

  if (r.strategy === "downgrade" && r.targetModelId && to) {
    const cheaper = pct(costOnModel(line, r.targetModelId), r.baseline);
    const tier = tierFor(r.targetModelId, line.taskType);
    const basis = basisFor(r.targetModelId, line.taskType);
    const tierText = tier ? `the ${TIER_LABEL[tier]} tier for ${task}` : `no tier for ${task}`;
    const basisText = basis ? ` (${BASIS_TEXT[basis]})` : "";
    return `${to} costs ${cheaper}% less than ${from} at list price and sits in ${tierText}${basisText}.`;
  }
  if (r.strategy === "routing" && to) {
    return `You need top-tier quality, so only the easy ${Math.round(r.routingShare * 100)}% of requests move to ${to} and the rest stay on ${from}.`;
  }
  const extra =
    r.totalSaving > 0 ? " The savings here come from caching, batch and the Meterline discount." : "";
  return `No cheaper model has enough quality evidence for ${task}, so the model stays the same.${extra}`;
}