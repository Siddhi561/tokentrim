import { describe, it, expect } from "vitest";
import { batchSaving } from "./batch";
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

describe("batchSaving", () => {
  it("discounts the cost left after caching where stacking is confirmed", () => {
    // Sonnet: cost $900, caching saves $166, left $734.
    // 734 x 0.4 x 0.5 = 146.8
    expect(batchSaving(line, "anthropic-sonnet-5-5")).toBeCloseTo(146.8, 2);
  });

  it("leaves the cached part out of the discount where stacking is not confirmed", () => {
    // Carbon: cost $1,800, caching saves $342, left $1,458.
    // Cached repeated part costs $58, so discountable is $1,400.
    // 1,400 x 0.4 x 0.5 = 280
    expect(batchSaving(line, "google-gemini-4-carbon")).toBeCloseTo(280, 2);
  });

  it("gives no saving when nothing can wait", () => {
    expect(
      batchSaving({ ...line, batchableShare: 0 }, "anthropic-sonnet-5-5"),
    ).toBe(0);
  });

  it("throws on an unknown model", () => {
    expect(() => batchSaving(line, "nope")).toThrow();
  });
});