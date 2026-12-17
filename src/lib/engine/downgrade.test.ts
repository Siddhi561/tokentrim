import { describe, it, expect } from "vitest";
import { bestDowngrade, rankOptions } from "./downgrade";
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

describe("bestDowngrade", () => {
  it("finds the cheapest allowed model and the saving", () => {
    // Good enough chat allows tier 1 and 2. Cheapest is DeepSeek V4 Pro:
    // 200M x $1.32 + 50M x $3.96 = $264 + $198 = $462. Fable costs $3,600.
    const result = bestDowngrade(line);
    expect(result).not.toBeNull();
    expect(result!.option.modelId).toBe("deepseek-v4-pro");
    expect(result!.option.cost).toBeCloseTo(462, 2);
    expect(result!.saving).toBeCloseTo(3138, 2);
  });

  it("only offers tier 1 models when the user must stay frontier", () => {
    const options = rankOptions({ ...line, quality: "frontier" });
    expect(options.every((o) => o.tier === 1)).toBe(true);
    // Cheapest tier 1 chat model is Gemini 4 Neon: $600 + $750 = $1,350.
    expect(options[0].modelId).toBe("google-gemini-4-neon");
    expect(options[0].cost).toBeCloseTo(1350, 2);
  });

  it("returns null when the user is already on the cheapest model", () => {
    const cheap = {
      ...line,
      modelId: "anthropic-haiku-5-5",
      quality: "cheapest" as const,
    };
    expect(bestDowngrade(cheap)).toBeNull();
  });
});