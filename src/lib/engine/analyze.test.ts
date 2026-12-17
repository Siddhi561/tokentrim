import { describe, it, expect } from "vitest";
import { MODELS } from "../pricing/models";
import { analyzeLine } from "./analyze";
import type { QualityNeed, TaskType, WorkloadLine } from "./types";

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

const sum = (l: ReturnType<typeof analyzeLine>["levers"]) =>
  l.downgrade + l.routing + l.caching + l.batch + l.meterline;

describe("analyzeLine: levers are applied in order, without double-counting", () => {
  it("prices caching on the model the user moves to, not the one they leave", () => {
    const r = analyzeLine(line);
    expect(r.strategy).toBe("downgrade");
    expect(r.targetModelId).toBe("deepseek-v4-pro");
    expect(r.levers.downgrade).toBeCloseTo(3138, 2);
    // Caching on Fable would have been $682. On DeepSeek V4 Pro it is $114.84.
    expect(r.levers.caching).toBeCloseTo(114.84, 2);
    // DeepSeek publishes no batch rate, so batch saves nothing.
    expect(r.levers.batch).toBe(0);
    expect(r.levers.meterline).toBeCloseTo(69.432, 3);
    expect(r.optimised).toBeCloseTo(277.728, 2);
    expect(r.totalSaving).toBeCloseTo(3322.272, 2);
  });

  it("lever savings always add up exactly to the total saving", () => {
    const qualities: QualityNeed[] = ["frontier", "good_enough", "cheapest"];
    const tasks: TaskType[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];

    for (const model of MODELS) {
      for (const quality of qualities) {
        for (const taskType of tasks) {
          const r = analyzeLine({ ...line, modelId: model.id, quality, taskType });
          expect(sum(r.levers)).toBeCloseTo(r.totalSaving, 6);
          expect(r.optimised).toBeGreaterThanOrEqual(0);
          for (const v of Object.values(r.levers)) {
            expect(v).toBeGreaterThanOrEqual(-1e-9);
          }
        }
      }
    }
  });

    it("uses routing when the user is already on the cheapest tier 1 model", () => {
    // Gemini 4 Neon is the cheapest tier 1 chat model, so there is no downgrade.
    const r = analyzeLine({ ...line, modelId: "google-gemini-4-neon", quality: "frontier" });
    expect(r.strategy).toBe("routing");
    expect(r.targetModelId).toBe("deepseek-v4-pro");
    expect(r.levers.downgrade).toBe(0);
    expect(r.levers.routing).toBeCloseTo(355.2, 2); // 0.4 x (1350 - 462)
  });

  it("never uses downgrade and routing together", () => {
    const r = analyzeLine(line);
    expect(r.levers.downgrade > 0 && r.levers.routing > 0).toBe(false);
  });

  it("finds no model change when the user is already on the cheapest model", () => {
    const r = analyzeLine({ ...line, modelId: "anthropic-haiku-5-5", quality: "cheapest" });
    expect(r.strategy).toBe("none");
    expect(r.levers.downgrade).toBe(0);
    expect(r.levers.routing).toBe(0);
    expect(r.levers.caching).toBeGreaterThan(0);
  });
});