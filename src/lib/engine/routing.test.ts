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
    it("routes the easy share to the cheapest model in the strongest non-frontier tier", () => {
    // Chat tier 2 models: Sonnet $900, Hydrogen $675, DeepSeek V4 Pro $462.
    // Tier 3 (GPT OSS 20B at $52) is ignored because tier 2 exists.
    // 0.4 x (3600 - 462) = 1255.2
    const plan = routingPlan(line);
    expect(plan).not.toBeNull();
    expect(plan!.share).toBe(0.4);
    expect(plan!.targetModelId).toBe("deepseek-v4-pro");
    expect(plan!.saving).toBeCloseTo(1255.2, 2);
  });

  it("never picks a model that has no placement for the task", () => {
    // Code has one tier 2 model: Sonnet 5.5 at $900.
    // Haiku (tier 3, $45) and unplaced models like Ministral ($25) are ignored.
    // 0.15 x (3600 - 900) = 405
    const plan = routingPlan({ ...line, taskType: "code" });
    expect(plan).not.toBeNull();
    expect(plan!.targetModelId).toBe("anthropic-sonnet-5-5");
    expect(plan!.saving).toBeCloseTo(405, 2);
  });
  it("returns null when no cheaper model exists", () => {
    const cheap = { ...line, modelId: "anthropic-haiku-5-5" };
    expect(routingPlan(cheap)).toBeNull();
  });
});