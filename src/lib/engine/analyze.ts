import { baselineCost, costOnModel } from "./baseline";
import { batchSaving } from "./batch";
import { cachingSaving } from "./caching";
import { bestDowngrade } from "./downgrade";
import { meterlineSaving } from "./meterline";
import { routingPlan } from "./routing";
import type { WorkloadLine } from "./types";

export type Strategy = "downgrade" | "routing" | "none";

export type Levers = {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  meterline: number;
};

export type LineResult = {
  lineId: string;
  strategy: Strategy;
  targetModelId: string | null; // where traffic moves to, if anywhere
  routingShare: number;         // 0 unless strategy is routing
  baseline: number;
  optimised: number;
  totalSaving: number;
  levers: Levers;
};

// A slice of a line's traffic running on one model.
type Stream = { line: WorkloadLine; modelId: string };

function scale(line: WorkloadLine, share: number): WorkloadLine {
  return { ...line, requestsPerMonth: line.requestsPerMonth * share };
}

// Step 2: decide where traffic goes. Downgrade or routing, never both.
function planStreams(line: WorkloadLine) {
  const downgrade = bestDowngrade(line);
  const routing = routingPlan(line);

  if (downgrade && (!routing || downgrade.saving >= routing.saving)) {
    return {
      strategy: "downgrade" as const,
      targetModelId: downgrade.option.modelId,
      routingShare: 0,
      streams: [{ line, modelId: downgrade.option.modelId }] as Stream[],
    };
  }
  if (routing) {
    return {
      strategy: "routing" as const,
      targetModelId: routing.targetModelId,
      routingShare: routing.share,
      streams: [
        { line: scale(line, 1 - routing.share), modelId: line.modelId },
        { line: scale(line, routing.share), modelId: routing.targetModelId },
      ] as Stream[],
    };
  }
  return {
    strategy: "none" as const,
    targetModelId: null,
    routingShare: 0,
    streams: [{ line, modelId: line.modelId }] as Stream[],
  };
}

export function analyzeLine(line: WorkloadLine): LineResult {
  // Step 1: baseline.
  const baseline = baselineCost(line);

  // Step 2: model change. Cost of all streams at list price.
  const plan = planStreams(line);
  const costAfterModelChange = plan.streams.reduce(
    (sum, s) => sum + costOnModel(s.line, s.modelId),
    0,
  );
  const modelSaving = baseline - costAfterModelChange;

  // Steps 3 and 4: priced on the model each stream actually runs on.
  const caching = plan.streams.reduce(
    (sum, s) => sum + cachingSaving(s.line, s.modelId),
    0,
  );
  const batch = plan.streams.reduce(
    (sum, s) => sum + batchSaving(s.line, s.modelId),
    0,
  );

  // Step 5: Meterline discount on what is left.
  const costBeforeMeterline = costAfterModelChange - caching - batch;
  const meterline = meterlineSaving(costBeforeMeterline);
  const optimised = costBeforeMeterline - meterline;

  return {
    lineId: line.id,
    strategy: plan.strategy,
    targetModelId: plan.targetModelId,
    routingShare: plan.routingShare,
    baseline,
    optimised,
    totalSaving: baseline - optimised,
    levers: {
      downgrade: plan.strategy === "downgrade" ? modelSaving : 0,
      routing: plan.strategy === "routing" ? modelSaving : 0,
      caching,
      batch,
      meterline,
    },
  };
}

export type WorkloadResult = {
  lines: LineResult[];
  baseline: number;
  optimised: number;
  monthlySaving: number;
  annualSaving: number;
  levers: Levers;
};

export function analyzeWorkload(lines: WorkloadLine[]): WorkloadResult {
  const results = lines.map(analyzeLine);
  const levers: Levers = { downgrade: 0, routing: 0, caching: 0, batch: 0, meterline: 0 };
  let baseline = 0;
  let optimised = 0;

  for (const r of results) {
    baseline += r.baseline;
    optimised += r.optimised;
    for (const key of Object.keys(levers) as (keyof Levers)[]) {
      levers[key] += r.levers[key];
    }
  }
  const monthlySaving = baseline - optimised;
  return { lines: results, baseline, optimised, monthlySaving, annualSaving: monthlySaving * 12, levers };
}