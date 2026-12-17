import { z } from "zod";
import { MODELS } from "../pricing/models";

const modelIds = new Set(MODELS.map((m) => m.id));

export const workloadLineSchema = z.object({
  id: z.string().min(1),
  modelId: z.string().refine((id) => modelIds.has(id), "Unknown model"),
  requestsPerMonth: z.number().min(0).max(10_000_000_000),
  inputTokens: z.number().min(0).max(2_000_000),
  outputTokens: z.number().min(0).max(1_000_000),
  taskType: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const workloadSchema = z.array(workloadLineSchema).min(1).max(10);