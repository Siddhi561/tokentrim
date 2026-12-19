import { z } from "zod";
import { workloadSchema } from "../workload/schema";

export const SPEND_BANDS = ["under_1k", "1k_10k", "10k_50k", "over_50k"] as const;

export const REPORT_ID = /^[a-f0-9]{12}$/;

export const reportRequestSchema = z.object({
  lines: workloadSchema,
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsCall: z.boolean().optional(),
  wantsAlert: z.boolean().optional(),
});