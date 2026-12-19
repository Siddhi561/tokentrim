import { NextResponse } from "next/server";
import { analyzeWorkload } from "@/lib/engine/analyze";
import { checkGuard, getCounter } from "@/lib/guard";
import { reportRequestSchema } from "@/lib/report/schema";
import { buildReportEmail } from "@/lib/email/report-email";
import { sendEmail } from "@/lib/email/send";
import { getSupabase } from "@/lib/supabase";

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid request.", 400);
  }

  const parsed = reportRequestSchema.safeParse(body);
  if (!parsed.success) return fail("Please check your email address and workload.", 400);
  const input = parsed.data;

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  try {
    const guard = await checkGuard(getCounter(), ip, {
      scope: "report",
      ipLimit: 10,
      ipWindowSeconds: 600,
      dailyCap: 100,
    });
    if (!guard.ok) return fail("Too many requests. Please try again later.", 429);
  } catch (error) {
    console.error("report guard:", error instanceof Error ? error.message : error);
    return fail("Saving is unavailable right now. Please try again later.", 503);
  }

  // Never trust numbers from the browser. The server recalculates from the workload.
  const result = analyzeWorkload(input.lines);
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12);

  try {
    const db = getSupabase();
    const { error: reportError } = await db.from("reports").insert({
      id,
      lines: input.lines,
      baseline: result.baseline,
      optimised: result.optimised,
      monthly_saving: result.monthlySaving,
      annual_saving: result.annualSaving,
    });
    if (reportError) throw new Error(reportError.message);

    const { error: leadError } = await db.from("leads").insert({
      report_id: id,
      email: input.email,
      company: input.company || null,
      role: input.role || null,
      spend_band: input.spendBand ?? null,
      wants_call: input.wantsCall ?? false,
      wants_alert: input.wantsAlert ?? false,
    });
    if (leadError) throw new Error(leadError.message);
  } catch (error) {
    console.error("report save:", error instanceof Error ? error.message : error);
    return fail("We could not save your report. Please try again.", 500);
  }

  // The report is saved. A failed email must not undo that, so it is reported separately.
  const siteUrl = process.env.SITE_URL || new URL(request.url).origin;
  let emailSent = false;
  try {
    await sendEmail(
      input.email,
      buildReportEmail(`${siteUrl}/r/${id}`, result.monthlySaving, result.annualSaving),
    );
    emailSent = true;
  } catch (error) {
    console.error("report email:", error instanceof Error ? error.message : error);
  }

  return NextResponse.json({ ok: true, id, emailSent });
}