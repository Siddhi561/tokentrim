import { getModelById } from "../pricing/models";
import type { WorkloadLine } from "./types";

const MILLION = 1_000_000;

export function baselineCost(line: WorkloadLine): number {
  const model = getModelById(line.modelId);
  if (!model) {
    throw new Error(`Unknown model id: ${line.modelId}`);
  }
  const inputTokens = line.requestsPerMonth * line.inputTokens;
  const outputTokens = line.requestsPerMonth * line.outputTokens;
  return (
    (inputTokens / MILLION) * model.inputPerM +
    (outputTokens / MILLION) * model.outputPerM
  );
}