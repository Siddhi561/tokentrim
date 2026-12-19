import { analyzeWorkload, type WorkloadResult } from "../engine/analyze";
import type { WorkloadLine } from "../engine/types";
import { getSupabase } from "../supabase";
import { workloadSchema } from "../workload/schema";
import { REPORT_ID } from "./schema";

export type LoadedReport = { lines: WorkloadLine[]; result: WorkloadResult };

// Reads only the reports table. Emails and companies live in leads and are never touched here.
export async function loadReport(id: string): Promise<LoadedReport | null> {
  if (!REPORT_ID.test(id)) return null;
  const { data } = await getSupabase().from("reports").select("lines").eq("id", id).maybeSingle();
  const lines = workloadSchema.safeParse(data?.lines);
  if (!lines.success) return null;
  return { lines: lines.data, result: analyzeWorkload(lines.data) };
}