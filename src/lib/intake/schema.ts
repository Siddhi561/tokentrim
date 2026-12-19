import { z } from "zod";
import { workloadLineSchema } from "../workload/schema";

export const INTAKE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "taskType",
  "quality",
  "repeatedPrefixShare",
  "batchableShare",
] as const;
export type IntakeField = (typeof INTAKE_FIELDS)[number];

// null means "the description did not say".
// "inferred" lists values the AI guessed instead of reading them from the text.
export const llmLineSchema = z.object({
  label: z.string().max(80),
  modelId: z.string().nullable(),
  requestsPerMonth: workloadLineSchema.shape.requestsPerMonth.nullable(),
  inputTokens: workloadLineSchema.shape.inputTokens.nullable(),
  outputTokens: workloadLineSchema.shape.outputTokens.nullable(),
  taskType: workloadLineSchema.shape.taskType.nullable(),
  quality: workloadLineSchema.shape.quality.nullable(),
  repeatedPrefixShare: workloadLineSchema.shape.repeatedPrefixShare.nullable(),
  batchableShare: workloadLineSchema.shape.batchableShare.nullable(),
  inferred: z.array(z.enum(INTAKE_FIELDS)),
});

export const llmResponseSchema = z.object({
  lines: z.array(llmLineSchema).min(1).max(10),
});