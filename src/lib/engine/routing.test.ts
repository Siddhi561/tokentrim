import { describe, it, expect } from "vitest";
import { routingPlan } from "./routing";
import type { WorkloadLine } from "./types";

const line: WorkloadLine = {
  id: "a",
  modelId: "anthropic-fable-5-2",
  requestsPerMonth: 100_000,
  inputTokens: 2000,
  outputTokens: 500,
  taskType: "chat",
  quality: "frontier",
  repeatedPrefixShare: 0.5,
  batchableShare: 0.4,
};

describe("routingPlan", () => {
  it("routes the easy share to the cheapest non-frontier model", () => {
    // Haiku and Luna both cost $45. Fable costs $3,600.
    // 0.4 x (3600 - 45) = 1422
    const plan = routingPlan(line);
    expect(plan).not.toBeNull();
    expect(plan!.share).toBe(0.4);
    expect(plan!.saving).toBeCloseTo(1422, 2);
  });

  it("never picks a model that is unsuitable for the task", () => {
    // Small models have no placement for code, so the target is a mid model ($900).
    // 0.15 x (3600 - 900) = 405
    const plan = routingPlan({ ...line, taskType: "code" });
    expect(plan).not.toBeNull();
    expect(plan!.saving).toBeCloseTo(405, 2);
  });

  it("returns null when no cheaper model exists", () => {
    const cheap = { ...line, modelId: "anthropic-haiku-5-5" };
    expect(routingPlan(cheap)).toBeNull();
  });
});