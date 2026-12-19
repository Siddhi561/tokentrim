"use client";

import { useState } from "react";
import type { WorkloadLine } from "@/lib/engine/types";

const inputClass =
  "w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-neutral-900";

const BANDS = [
  { value: "", label: "Prefer not to say" },
  { value: "under_1k", label: "Under $1,000" },
  { value: "1k_10k", label: "$1,000 to $10,000" },
  { value: "10k_50k", label: "$10,000 to $50,000" },
  { value: "over_50k", label: "Over $50,000" },
];

export default function SaveReport(props: { lines: WorkloadLine[]; lowSaving: boolean }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [band, setBand] = useState("");
  const [wantsCall, setWantsCall] = useState(false);
  const [wantsAlert, setWantsAlert] = useState(props.lowSaving);
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "failed">("idle");
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const [emailSent, setEmailSent] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: props.lines,
          email,
          company: company || undefined,
          role: role || undefined,
          spendBand: band || undefined,
          wantsCall,
          wantsAlert,
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = (await res.json()) as {
        ok: boolean;
        id?: string;
        emailSent?: boolean;
        message?: string;
      };
      if (data.ok && data.id) {
        setLink(`${window.location.origin}/r/${data.id}`);
        setEmailSent(data.emailSent === true);
        setStatus("done");
      } else {
        setStatus("failed");
        setMessage(data.message ?? "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("failed");
      setMessage("We could not reach the server. Please try again.");
    }
  }

  return (
    <section className="rounded-xl border border-neutral-300 p-6">
      <div id="price-alert" />
      <h3 id="save-report" className="text-lg font-bold">
        {props.lowSaving ? "Get told when prices drop for your stack" : "Save this report"}
      </h3>
      <p className="mt-1 text-sm opacity-80">
        You get a link you can share. The public version never shows your email or company.
      </p>

      {status === "done" ? (
        <div role="status" className="mt-4 text-sm">
          <p className="font-semibold">Saved. Your report link:</p>
          <p className="mt-1 break-all">
            <a className="underline" href={link}>
              {link}
            </a>
          </p>
          <p className="mt-2">
            {emailSent
              ? "We also emailed you the link. Check your spam folder if it does not arrive."
              : "We could not send the email, so please keep this link."}
          </p>
        </div>
      ) : (
        <form onSubmit={save} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label htmlFor="lead-email" className="text-sm font-medium">
              Email (required)
            </label>
            <input
              id="lead-email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="lead-company" className="text-sm font-medium">
              Company (optional)
            </label>
            <input
              id="lead-company"
              maxLength={120}
              autoComplete="organization"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="lead-role" className="text-sm font-medium">
              Role (optional)
            </label>
            <input
              id="lead-role"
              maxLength={120}
              autoComplete="organization-title"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label htmlFor="lead-band" className="text-sm font-medium">
              Monthly LLM spend (optional)
            </label>
            <select
              id="lead-band"
              value={band}
              onChange={(e) => setBand(e.target.value)}
              className={inputClass}
            >
              {BANDS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          {props.lowSaving ? (
            <label className="flex items-start gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={wantsAlert}
                onChange={(e) => setWantsAlert(e.target.checked)}
                className="mt-1"
              />
              <span>Email me when prices drop for my stack.</span>
            </label>
          ) : (
            <label className="flex items-start gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={wantsCall}
                onChange={(e) => setWantsCall(e.target.checked)}
                className="mt-1"
              />
              <span>I would like a call with Meterline about capturing these savings.</span>
            </label>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={status === "saving"}
              className="rounded-md bg-blue-700 px-5 py-2 font-medium text-white disabled:opacity-50"
            >
              {status === "saving" ? "Saving…" : "Save report"}
            </button>
            <p role="alert" className="mt-2 text-sm text-red-700">
              {message}
            </p>
          </div>
        </form>
      )}
    </section>
  );
}