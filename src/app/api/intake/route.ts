import { NextResponse } from "next/server";
import { checkGuard, getCounter } from "@/lib/guard";
import { callGemini } from "@/lib/intake/gemini";
import { parseIntake } from "@/lib/intake/parse";
import { MAX_INPUT_CHARS, buildSystemPrompt, buildUserMessage } from "@/lib/intake/prompt";

const MANUAL = "Please fill in the form below by hand.";

function fail(reason: string, message: string, status = 200) {
  return NextResponse.json({ ok: false, reason, message }, { status });
}

export async function POST(request: Request) {
  let description = "";
  try {
    const body = await request.json();
    description = typeof body?.description === "string" ? body.description.trim() : "";
  } catch {
    // fall through to the empty check
  }
  if (!description) return fail("bad_input", "Please describe your workload first.", 400);
  if (description.length > MAX_INPUT_CHARS) {
    return fail("too_long", `Please keep it under ${MAX_INPUT_CHARS} characters.`, 400);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const cap = Number(process.env.INTAKE_DAILY_CAP);
  try {
    const guard = await checkGuard(getCounter(), ip, {
      ipLimit: Number(process.env.INTAKE_IP_LIMIT) || 5,
      ipWindowSeconds: 600,
      dailyCap: Number.isFinite(cap) && cap > 0 ? cap : 15,
    });
    if (!guard.ok) {
      return guard.reason === "ip_limit"
        ? fail("ip_limit", `Too many requests. Please wait a few minutes. ${MANUAL}`, 429)
        : fail("daily_cap", `The free AI helper has reached its daily limit. ${MANUAL}`, 429);
    }
  } catch (error) {
    // If the counter is down, do not call the AI. Fail closed to protect the quota.
    console.error("intake guard:", error instanceof Error ? error.message : error);
    return fail("ai_unavailable", `The AI helper is unavailable. ${MANUAL}`);
  }

  try {
    const text = await callGemini(buildSystemPrompt(), buildUserMessage(description));
    const result = parseIntake(text);
    if (!result.ok) {
      console.error("intake: answer rejected:", result.reason, "| raw:", text.slice(0, 300));
      return fail("invalid_output", `The AI answer could not be used. ${MANUAL}`);
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error("intake: Gemini call failed:", error instanceof Error ? error.message : error);
    return fail("ai_failed", `The AI helper is unavailable right now. ${MANUAL}`);
  }
}