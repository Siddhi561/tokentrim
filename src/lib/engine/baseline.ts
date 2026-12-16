import { getModelById } from "../pricing/models";
import type { WorkloadLine } from "./types";

const MILLION = 1_000_000;

// Monthly cost of running this line's traffic on a given model, at list price.
export function costOnModel(line: WorkloadLine, modelId: string): number {
  const model = getModelById(modelId);
  if (!model) {
    throw new Error(`Unknown model id: ${modelId}`);
  }
  const inputTokens = line.requestsPerMonth * line.inputTokens;
  const outputTokens = line.requestsPerMonth * line.outputTokens;
  return (
    (inputTokens / MILLION) * model.inputPerM +
    (outputTokens / MILLION) * model.outputPerM
  );
}

// Step 1: what the user pays today.
export function baselineCost(line: WorkloadLine): number {
  return costOnModel(line, line.modelId);
}