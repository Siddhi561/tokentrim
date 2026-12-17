import { describe, it, expect } from "vitest";
import { workloadLineSchema } from "./schema";

const valid = {
  id: "a",
  modelId: "anthropic-sonnet-5-5",
  requestsPerMonth: 10_000,
  inputTokens: 1000,
  outputTokens: 300,
  taskType: "chat",
  quality: "good_enough",
  repeatedPrefixShare: 0.3,
  batchableShare: 0,
};

describe("workloadLineSchema", () => {
  it("accepts a valid line", () => {
    expect(workloadLineSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a model id that does not exist", () => {
    expect(workloadLineSchema.safeParse({ ...valid, modelId: "gpt-99" }).success).toBe(false);
  });

  it("rejects a share outside 0 to 1", () => {
    expect(workloadLineSchema.safeParse({ ...valid, repeatedPrefixShare: 1.5 }).success).toBe(false);
  });
});