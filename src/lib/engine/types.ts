export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityNeed = "frontier" | "good_enough" | "cheapest";

export type WorkloadLine = {
  id: string;
  modelId: string;            // must match an id in MODELS
  requestsPerMonth: number;
  inputTokens: number;        // average per request
  outputTokens: number;       // average per request
  taskType: TaskType;
  quality: QualityNeed;
  repeatedPrefixShare: number; // 0 to 1: share of input that repeats
  batchableShare: number;      // 0 to 1: share of requests that can wait 24h
};