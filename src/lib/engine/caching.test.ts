import { describe, it, expect } from "vitest";
import { cachingSaving } from "./caching";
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

describe("cachingSaving", () => {
  it("uses read and write prices on the model passed in", () => {
    // 100M repeated tokens. Normal: 100M x $2 = $200.
    // Cached: 90M x $0.10 + 10M x $2.50 = $9 + $25 = $34. Saving $166.
    expect(cachingSaving(line, "anthropic-sonnet-5-5")).toBeCloseTo(166, 2);
  });

  it("gives a different saving on the model the user is leaving", () => {
    // Fable: normal 100M x $8 = $800. Cached: 90M x $0.20 + 10M x $10 = $118. Saving $682.
    expect(cachingSaving(line, "anthropic-fable-5-2")).toBeCloseTo(682, 2);
  });

  it("bills writes as normal input when the model has no write fee", () => {
    // Carbon: normal 100M x $4 = $400. Cached: 90M x $0.20 + 10M x $4 = $18 + $40 = $58.
    expect(cachingSaving(line, "google-gemini-4-carbon")).toBeCloseTo(342, 2);
  });

  it("gives no saving when nothing is repeated", () => {
    expect(
      cachingSaving({ ...line, repeatedPrefixShare: 0 }, "anthropic-sonnet-5-5"),
    ).toBe(0);
  });
});