import { describe, it, expect } from "vitest";
import { topOptions } from "./options";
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

describe("topOptions", () => {
  it("lists your model first, then at most three alternatives, cheapest first", () => {
    const rows = topOptions(line);
    expect(rows[0].isCurrent).toBe(true);
    expect(rows.length).toBeLessThanOrEqual(4);
    const alts = rows.slice(1);
    for (let i = 1; i < alts.length; i++) {
      expect(alts[i].cost).toBeGreaterThanOrEqual(alts[i - 1].cost);
    }
  });

  it("only offers frontier models when the user must stay frontier", () => {
    const rows = topOptions({ ...line, quality: "frontier" });
    expect(rows.slice(1).every((r) => r.tier === 1)).toBe(true);
  });

  it("says when a tier placement is a judgment call", () => {
    const rows = topOptions({ ...line, taskType: "summarisation" });
    expect(rows[1].tradeoff).toContain("judgment call");
  });
});