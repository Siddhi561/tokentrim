"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { MODELS } from "@/lib/pricing/models";
import { analyzeWorkload } from "@/lib/engine/analyze";
import type { QualityNeed, TaskType, WorkloadLine } from "@/lib/engine/types";
import type { IntakeLine } from "@/lib/intake/parse";
import type { IntakeField } from "@/lib/intake/schema";
import { workloadSchema } from "@/lib/workload/schema";
import { defaultLine, loadWorkload, saveWorkload } from "@/lib/workload/storage";
import IntakePanel from "./IntakePanel";
import Results from "./Results";
import SaveReport from "./SaveReport";

const TASKS: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat assistant" },
  { value: "classification", label: "Classification or extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG or Q&A over documents" },
  { value: "agentic", label: "Agentic or multi-step" },
];

const QUALITY: { value: QualityNeed; label: string }[] = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "good_enough", label: "Good enough is fine" },
  { value: "cheapest", label: "Cheapest that works" },
];

const providers = Array.from(new Set(MODELS.map((m) => m.provider)));
const inputClass =
  "w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-neutral-900";

const subscribe = () => () => { };
function useIsClient() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

function Field(props: {
  id: string;
  label: string;
  hint?: string;
  inferred?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={props.id} className="text-sm font-medium">
        {props.label}
        {props.inferred && (
          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">
            Inferred, please check
          </span>
        )}
      </label>
      {props.children}
      {props.hint && <p className="text-xs opacity-80">{props.hint}</p>}
    </div>
  );
}

function NumberInput(props: {
  id: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <input
      id={props.id}
      type="number"
      inputMode="decimal"
      min={props.min ?? 0}
      max={props.max}
      value={Number.isFinite(props.value) ? props.value : 0}
      onChange={(e) => props.onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      className={inputClass}
    />
  );
}

function FormBody() {
  const [lines, setLines] = useState<WorkloadLine[]>(
    () => loadWorkload(window.localStorage) ?? [defaultLine()],
  );
  const [inferred, setInferred] = useState<Record<string, IntakeField[]>>({});
  const [calculated, setCalculated] = useState(false);
  const [reviewed, setReviewed] = useState(false);

  useEffect(() => {
    saveWorkload(window.localStorage, lines);
  }, [lines]);

  const validation = useMemo(() => workloadSchema.safeParse(lines), [lines]);
  const result = useMemo(
    () => (calculated && validation.success ? analyzeWorkload(validation.data) : null),
    [calculated, validation],
  );

  const flag = (lineId: string, field: IntakeField) => (inferred[lineId] ?? []).includes(field);
  const needsReview = lines.some((l) => (inferred[l.id] ?? []).length > 0);
  const guessedCount = lines.reduce((n, l) => n + (inferred[l.id]?.length ?? 0), 0);

  function applyIntake(items: IntakeLine[]) {
    setReviewed(false);
    setLines(items.map((i) => i.line));
    setInferred(Object.fromEntries(items.map((i) => [i.line.id, i.inferred])));
    setCalculated(false);
  }
  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    setInferred((prev) => {
      const current = prev[id];
      if (!current) return prev;
      const touched = Object.keys(patch);
      return { ...prev, [id]: current.filter((f) => !touched.includes(f)) };
    });
    setCalculated(false);
  }
  function addLine() {
    setLines((prev) => (prev.length >= 10 ? prev : [...prev, defaultLine()]));
    setCalculated(false);
  }
  function removeLine(id: string) {
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((l) => l.id !== id)));
    setCalculated(false);
  }

  const errors = validation.success
    ? []
    : validation.error.issues.map(
      (i) => `Line ${Number(i.path[0]) + 1}: ${String(i.path[1] ?? "")} ${i.message}`,
    );

  return (
    <div>
      <IntakePanel onApply={applyIntake} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (validation.success && (!needsReview || reviewed)) setCalculated(true);
        }}
        className="flex flex-col gap-6"
      >
        {lines.map((line, index) => (
          <fieldset key={line.id} className="rounded-lg border border-neutral-300 p-4">
            <legend className="px-2 text-sm font-semibold">Workload line {index + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id={`${line.id}-model`} label="Current model" inferred={flag(line.id, "modelId")}>
                <select
                  id={`${line.id}-model`}
                  value={line.modelId}
                  onChange={(e) => updateLine(line.id, { modelId: e.target.value })}
                  className={inputClass}
                >
                  {providers.map((provider) => (
                    <optgroup key={provider} label={provider}>
                      {MODELS.filter((m) => m.provider === provider).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </Field>

              <Field id={`${line.id}-task`} label="Task type" inferred={flag(line.id, "taskType")}>
                <select
                  id={`${line.id}-task`}
                  value={line.taskType}
                  onChange={(e) => updateLine(line.id, { taskType: e.target.value as TaskType })}
                  className={inputClass}
                >
                  {TASKS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id={`${line.id}-requests`}
                label="Requests per month"
                inferred={flag(line.id, "requestsPerMonth")}
              >
                <NumberInput
                  id={`${line.id}-requests`}
                  value={line.requestsPerMonth}
                  onChange={(n) => updateLine(line.id, { requestsPerMonth: n })}
                />
              </Field>

              <Field
                id={`${line.id}-quality`}
                label="Quality requirement"
                inferred={flag(line.id, "quality")}
              >
                <select
                  id={`${line.id}-quality`}
                  value={line.quality}
                  onChange={(e) => updateLine(line.id, { quality: e.target.value as QualityNeed })}
                  className={inputClass}
                >
                  {QUALITY.map((q) => (
                    <option key={q.value} value={q.value}>
                      {q.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id={`${line.id}-input`}
                label="Average input tokens per request"
                inferred={flag(line.id, "inputTokens")}
              >
                <NumberInput
                  id={`${line.id}-input`}
                  value={line.inputTokens}
                  onChange={(n) => updateLine(line.id, { inputTokens: n })}
                />
              </Field>

              <Field
                id={`${line.id}-output`}
                label="Average output tokens per request"
                inferred={flag(line.id, "outputTokens")}
              >
                <NumberInput
                  id={`${line.id}-output`}
                  value={line.outputTokens}
                  onChange={(n) => updateLine(line.id, { outputTokens: n })}
                />
              </Field>

              <Field
                id={`${line.id}-prefix`}
                label="Repeated prefix (% of input)"
                hint="System prompt or shared context sent on every request. Used for caching."
                inferred={flag(line.id, "repeatedPrefixShare")}
              >
                <NumberInput
                  id={`${line.id}-prefix`}
                  value={Math.round(line.repeatedPrefixShare * 100)}
                  max={100}
                  onChange={(n) => updateLine(line.id, { repeatedPrefixShare: n / 100 })}
                />
              </Field>

              <Field
                id={`${line.id}-batch`}
                label="Requests that can wait 24 hours (%)"
                hint="Used for batch pricing."
                inferred={flag(line.id, "batchableShare")}
              >
                <NumberInput
                  id={`${line.id}-batch`}
                  value={Math.round(line.batchableShare * 100)}
                  max={100}
                  onChange={(n) => updateLine(line.id, { batchableShare: n / 100 })}
                />
              </Field>
            </div>

            <button
              type="button"
              onClick={() => removeLine(line.id)}
              disabled={lines.length === 1}
              className="mt-4 text-sm underline disabled:cursor-not-allowed disabled:opacity-50"
            >
              Remove this line
            </button>
          </fieldset>
        ))}

        {needsReview && (
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={reviewed}
              onChange={(e) => setReviewed(e.target.checked)}
              className="mt-1"
            />
            <span>
              I have checked the values marked “Inferred”. They are guesses from my description,
              and the estimate is only as accurate as they are.
            </span>
          </label>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={addLine}
            disabled={lines.length >= 10}
            className="rounded-md border border-neutral-400 px-4 py-2 disabled:opacity-50"
          >
            Add another line
          </button>
          <button
            type="submit"
            disabled={!validation.success || (needsReview && !reviewed)}
            className="rounded-md bg-blue-700 px-5 py-2 font-medium text-white disabled:opacity-50"
          >
            Calculate savings
          </button>
        </div>

        {errors.length > 0 && (
          <ul role="alert" className="list-disc pl-5 text-sm text-red-700">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}
      </form>

      <div aria-live="polite" className="mt-10">
        {result && validation.success && (
          <div className="flex flex-col gap-8">
            <Results lines={validation.data} result={result} guessedCount={guessedCount} />
            <SaveReport lines={validation.data} lowSaving={result.monthlySaving < 50} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function WorkloadForm() {
  const isClient = useIsClient();
  return isClient ? <FormBody /> : <p>Loading your saved workload…</p>;
}