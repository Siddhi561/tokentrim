import { describe, it, expect } from "vitest";
import { parseIntake } from "./parse";

const full = {
  lines: [
    {
      label: "Support bot",
      modelId: "openai-gpt-6-3-astra",
      requestsPerMonth: 40000,
      inputTokens: 3000,
      outputTokens: 400,
      taskType: "chat",
      quality: "good_enough",
      repeatedPrefixShare: 0.6,
      batchableShare: 0,
      inferred: ["inputTokens", "outputTokens", "repeatedPrefixShare"],
    },
  ],
};

describe("parseIntake", () => {
  it("accepts valid output and keeps the inferred markers", () => {
    const result = parseIntake(JSON.stringify(full));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines[0].line.requestsPerMonth).toBe(40000);
    // The AI listed three fields. The code adds quality and batch, which are always flagged.
    expect(result.lines[0].inferred).toEqual([
      "inputTokens",
      "outputTokens",
      "quality",
      "repeatedPrefixShare",
      "batchableShare",
    ]);
  });

  it("fills missing values with safe defaults and marks them inferred", () => {
    const sparse = {
      lines: [
        {
          label: "x",
          modelId: null,
          requestsPerMonth: 5000,
          inputTokens: null,
          outputTokens: null,
          taskType: "chat",
          quality: null,
          repeatedPrefixShare: null,
          batchableShare: null,
          inferred: [],
        },
      ],
    };
    const result = parseIntake(JSON.stringify(sparse));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines[0].line.repeatedPrefixShare).toBe(0);
    expect(result.lines[0].line.batchableShare).toBe(0);
    expect(result.lines[0].inferred).toEqual([
      "modelId",
      "inputTokens",
      "outputTokens",
      "quality",
      "repeatedPrefixShare",
      "batchableShare",
    ]);
  });

  it("always flags quality, prefix and batch even when the AI does not", () => {
    const quiet = { lines: [{ ...full.lines[0], inferred: [] }] };
    const result = parseIntake(JSON.stringify(quiet));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines[0].inferred).toEqual(["quality", "repeatedPrefixShare", "batchableShare"]);
  });

  it("treats an unknown model id as missing and marks it inferred", () => {
    const unknown = { lines: [{ ...full.lines[0], modelId: "llama-9000", inferred: [] }] };
    const result = parseIntake(JSON.stringify(unknown));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.lines[0].line.modelId).toBe("anthropic-sonnet-5-5");
    expect(result.lines[0].inferred).toContain("modelId");
  });

  it("accepts JSON wrapped in a markdown code fence", () => {
    const result = parseIntake("```json\n" + JSON.stringify(full) + "\n```");
    expect(result.ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    expect(parseIntake("Sorry, I cannot help with that.")).toEqual({
      ok: false,
      reason: "not_json",
    });
  });

  it("rejects a share outside 0 to 1", () => {
    const bad = { lines: [{ ...full.lines[0], repeatedPrefixShare: 1.5 }] };
    expect(parseIntake(JSON.stringify(bad))).toEqual({ ok: false, reason: "invalid_output" });
  });

  it("rejects an empty list of lines", () => {
    expect(parseIntake(JSON.stringify({ lines: [] }))).toEqual({
      ok: false,
      reason: "invalid_output",
    });
  });
});