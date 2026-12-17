import type { WorkloadLine } from "../engine/types";
import { workloadSchema } from "./schema";

export const STORAGE_KEY = "tokentrim:workload:v1";

export function defaultLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    modelId: "anthropic-sonnet-5-5",
    requestsPerMonth: 10_000,
    inputTokens: 1000,
    outputTokens: 300,
    taskType: "chat",
    quality: "good_enough",
    repeatedPrefixShare: 0.3,
    batchableShare: 0,
  };
}

// Returns saved lines, or null if nothing is saved or the saved data is not valid.
export function loadWorkload(storage: Pick<Storage, "getItem">): WorkloadLine[] | null {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = workloadSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveWorkload(storage: Pick<Storage, "setItem">, lines: WorkloadLine[]): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(lines));
    return true;
  } catch {
    return false; // storage full or blocked
  }
}