import { MODELS } from "../pricing/models";
import type { WorkloadLine } from "../engine/types";
import { workloadLineSchema } from "../workload/schema";
import { INTAKE_FIELDS, llmResponseSchema, type IntakeField } from "./schema";

export type IntakeLine = { label: string; line: WorkloadLine; inferred: IntakeField[] };
export type IntakeResult =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; reason: "not_json" | "invalid_output" };

const knownModels = new Set(MODELS.map((m) => m.id));

// Used when the description does not say. Shares default to 0 so we never invent savings.
const DEFAULTS = {
  modelId: "anthropic-sonnet-5-5",
  requestsPerMonth: 10_000,
  inputTokens: 1000,
  outputTokens: 300,
  taskType: "chat",
  quality: "good_enough",
  repeatedPrefixShare: 0,
  batchableShare: 0,
} as const;

// Users rarely state these exactly. Always ask them to confirm, instead of
// trusting the AI to report its own guesses.
const ALWAYS_REVIEW: IntakeField[] = ["quality", "repeatedPrefixShare", "batchableShare"];

function stripFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
}

export function parseIntake(raw: string): IntakeResult {
  let data: unknown;
  try {
    data = JSON.parse(stripFences(raw));
  } catch {
    return { ok: false, reason: "not_json" };
  }

  const parsed = llmResponseSchema.safeParse(data);
  if (!parsed.success) return { ok: false, reason: "invalid_output" };

  const lines: IntakeLine[] = [];
  for (const item of parsed.data.lines) {
    const inferred = new Set<IntakeField>(item.inferred);
    // A model id we do not know is treated as missing, not as an error.
    const modelId = item.modelId !== null && knownModels.has(item.modelId) ? item.modelId : null;

    // Anything the description did not say is filled by a default and marked inferred.
    for (const field of INTAKE_FIELDS) {
      if (item[field] === null) inferred.add(field);
    }
    if (modelId === null) inferred.add("modelId");

    for (const field of ALWAYS_REVIEW) inferred.add(field);

    const checked = workloadLineSchema.safeParse({
      id: crypto.randomUUID(),
      modelId: modelId ?? DEFAULTS.modelId,
      requestsPerMonth: item.requestsPerMonth ?? DEFAULTS.requestsPerMonth,
      inputTokens: item.inputTokens ?? DEFAULTS.inputTokens,
      outputTokens: item.outputTokens ?? DEFAULTS.outputTokens,
      taskType: item.taskType ?? DEFAULTS.taskType,
      quality: item.quality ?? DEFAULTS.quality,
      repeatedPrefixShare: item.repeatedPrefixShare ?? DEFAULTS.repeatedPrefixShare,
      batchableShare: item.batchableShare ?? DEFAULTS.batchableShare,
    });
    if (!checked.success) return { ok: false, reason: "invalid_output" };

    lines.push({
      label: item.label,
      line: checked.data,
      inferred: INTAKE_FIELDS.filter((f) => inferred.has(f)),
    });
  }
  return { ok: true, lines };
}