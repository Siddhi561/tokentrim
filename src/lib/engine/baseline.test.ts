import { describe, it, expect } from "vitest";
import { baselineCost } from "./baseline";
import type { WorkloadLine } from "./types";

const line: WorkloadLine = {
  id: "a",
  modelId: "anthropic-fable-5-2",
  requestsPerMonth: 100_000,
  inputTokens: 2000,
  outputTokens: 500,
  taskType: "chat",
  quality: "good_enough",
  repeatedPrefixShare: 0.5,
  batchableShare: 0.4,
};

describe("baselineCost", () => {
  it("prices input and output tokens separately", () => {
    // 200M input x $8 = $1,600 and 50M output x $40 = $2,000
    expect(baselineCost(line)).toBeCloseTo(3600, 2);
  });

  it("throws on an unknown model", () => {
    expect(() => baselineCost({ ...line, modelId: "nope" })).toThrow();
  });
});