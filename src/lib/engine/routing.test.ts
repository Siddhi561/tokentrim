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
    // Cheapest non-frontier chat model is GPT OSS 20B on Groq:
    // 200M x $0.17 + 50M x $0.36 = $34 + $18 = $52.
    // 0.4 x (3600 - 52) = 1419.2
    const plan = routingPlan(line);
    expect(plan).not.toBeNull();
    expect(plan!.share).toBe(0.4);
    expect(plan!.targetModelId).toBe("groq-gpt-oss-20b");
    expect(plan!.saving).toBeCloseTo(1419.2, 2);
  });

  it("never picks a model that has no placement for the task", () => {
    // Ministral 3 (3B) costs only $25 but has no code placement, so it is skipped.
    // Haiku 5.5 has a sourced code placement (tier 3) and costs $45.
    // 0.15 x (3600 - 45) = 533.25
    const plan = routingPlan({ ...line, taskType: "code" });
    expect(plan).not.toBeNull();
    expect(plan!.targetModelId).toBe("anthropic-haiku-5-5");
    expect(plan!.saving).toBeCloseTo(533.25, 2);
  });
  it("returns null when no cheaper model exists", () => {
    const cheap = { ...line, modelId: "anthropic-haiku-5-5" };
    expect(routingPlan(cheap)).toBeNull();
  });
});