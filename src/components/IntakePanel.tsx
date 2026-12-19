"use client";

import { useState } from "react";
import type { IntakeLine } from "@/lib/intake/parse";
import { MAX_INPUT_CHARS } from "@/lib/intake/prompt";

type ApiResponse =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; reason: string; message: string };

export default function IntakePanel({ onApply }: { onApply: (lines: IntakeLine[]) => void }) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "failed">("idle");
  const [message, setMessage] = useState("");

  async function run() {
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: text }),
        signal: AbortSignal.timeout(25_000),
      });
      const data = (await res.json()) as ApiResponse;
      if (data.ok) {
        onApply(data.lines);
        setStatus("done");
        setMessage("Done. Check the values below. Items marked “Inferred” are guesses, so please correct them.");
      } else {
        setStatus("failed");
        setMessage(data.message);
      }
    } catch {
      setStatus("failed");
      setMessage("The AI helper could not be reached. Please fill in the form below by hand.");
    }
  }

  return (
    <section className="mb-8 rounded-lg border border-neutral-300 p-4">
      <h2 className="text-lg font-semibold">Describe your workload in plain English (optional)</h2>
      <label htmlFor="intake-text" className="mt-2 block text-sm">
        For example: a support bot on GPT-4-class models, about 40k chats a month, long system
        prompt, and a nightly job that tags 200k tickets.
      </label>
      <textarea
        id="intake-text"
        value={text}
        maxLength={MAX_INPUT_CHARS}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        className="mt-2 w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-neutral-900"
      />
      <p className="mt-1 text-xs opacity-80">
        {text.length}/{MAX_INPUT_CHARS} characters. Do not paste secrets or personal data. Your
        text is sent to Google’s Gemini API (free tier), which may use it to improve Google
        products.
      </p>
      <button
        type="button"
        onClick={run}
        disabled={status === "loading" || text.trim().length === 0}
        className="mt-3 rounded-md bg-blue-700 px-4 py-2 font-medium text-white disabled:opacity-50"
      >
        {status === "loading" ? "Reading your description…" : "Fill the form for me"}
      </button>
      <p
        role="status"
        className={`mt-3 text-sm ${status === "failed" ? "text-red-700" : ""}`}
      >
        {message}
      </p>
    </section>
  );
}