import { getModelById } from "@/lib/pricing/models";
import type { Levers, WorkloadResult } from "@/lib/engine/analyze";
import { TIER_LABEL, explainLine, topOptions } from "@/lib/engine/options";
import type { WorkloadLine } from "@/lib/engine/types";

const BIG_SAVING = 1000; // per month
const SMALL_SAVING = 50; // per month

function fmt(n: number): string {
  const digits = Math.abs(n) >= 100 ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

const LEVER_ROWS: { key: keyof Levers; label: string }[] = [
  { key: "downgrade", label: "1. Cheaper model" },
  { key: "routing", label: "1. Routing easy requests" },
  { key: "caching", label: "2. Prompt caching" },
  { key: "batch", label: "3. Batch pricing" },
  { key: "meterline", label: "4. Meterline 20% discount" },
];

function LeverChart({ levers }: { levers: Levers }) {
  const rows = LEVER_ROWS.map((r) => ({ ...r, value: levers[r.key] }));
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="mt-4 flex flex-col gap-4">
      {rows.map((r) => (
        <li key={r.key}>
          <div className="flex justify-between gap-4 text-sm">
            <span>{r.label}</span>
            <span className="font-semibold">{fmt(r.value)} / month</span>
          </div>
          <div className="mt-1 h-3 w-full rounded bg-neutral-700/40" aria-hidden="true">
            <div className="h-3 rounded bg-blue-500" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Results(props: {
  lines: WorkloadLine[];
  result: WorkloadResult;
  guessedCount: number;
}) {
  const { lines, result, guessedCount } = props;
  const selfServe = result.monthlySaving - result.levers.meterline;

  return (
    <section aria-labelledby="results-heading" className="flex flex-col gap-8">
      <div className="rounded-xl border border-neutral-300 p-6">
        <h2 id="results-heading" className="text-xl font-bold">
          Your estimate
        </h2>
        <dl className="mt-4 grid gap-6 sm:grid-cols-3">
          <div>
            <dt className="text-sm opacity-80">Spend today (per month)</dt>
            <dd className="text-3xl font-bold">{fmt(result.baseline)}</dd>
          </div>
          <div>
            <dt className="text-sm opacity-80">Optimised (per month)</dt>
            <dd className="text-3xl font-bold">{fmt(result.optimised)}</dd>
          </div>
          <div>
            <dt className="text-sm opacity-80">Annual savings</dt>
            <dd className="text-4xl font-extrabold text-green-500">{fmt(result.annualSaving)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm opacity-80">
          {fmt(selfServe)} a month of this needs no vendor change (model, caching, batch).{" "}
          {fmt(result.levers.meterline)} a month is Meterline&apos;s 20% discount.
        </p>
      </div>

      {result.monthlySaving > BIG_SAVING && (
        <div className="rounded-xl border-2 border-blue-500 p-6">
          <h3 className="text-lg font-bold">
            You could be saving {fmt(result.monthlySaving)} a month. Meterline can capture more of it.
          </h3>
          <p className="mt-2 text-sm">
            Meterline sells committed capacity at 20% off list price and runs a gateway that sends
            each request to the cheapest model that can handle it, so you do not have to build this
            by hand.
          </p>
          <a
            href="#save-report"
            className="mt-4 inline-block rounded-md bg-blue-700 px-5 py-2 font-medium text-white"
          >
            Save this report and talk to Meterline
          </a>
        </div>
      )}

      {result.monthlySaving < SMALL_SAVING && (
        <div className="rounded-xl border border-neutral-300 p-6">
          <h3 className="text-lg font-bold">Your setup already looks efficient</h3>
          <p className="mt-2 text-sm">
            We found about {fmt(result.monthlySaving)} a month, which is not worth a migration, and
            we will not invent more. Prices change often. We can email you when they drop for your
            stack.
          </p>
          <a
            href="#price-alert"
            className="mt-4 inline-block rounded-md border border-neutral-400 px-5 py-2 font-medium"
          >
            Tell me when prices drop
          </a>
        </div>
      )}

      <div className="rounded-xl border border-neutral-300 p-6">
        <h3 className="text-lg font-bold">Where the savings come from</h3>
        <p className="mt-1 text-sm opacity-80">
          Applied in this order, so no saving is counted twice. Caching and batch are priced on the
          model you would move to.
        </p>
        <LeverChart levers={result.levers} />
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-bold">Line by line</h3>
        {result.lines.map((r, i) => {
          const line = lines[i];
          const from = getModelById(line.modelId)?.name ?? line.modelId;
          const options = topOptions(line);
          return (
            <article key={r.lineId} className="rounded-xl border border-neutral-300 p-5">
              <h4 className="font-semibold">
                Line {i + 1}: {from}
              </h4>
              <p className="mt-1 text-sm">
                {fmt(r.baseline)} to {fmt(r.optimised)} per month. Saves{" "}
                <strong>{fmt(r.totalSaving)}</strong> a month.
              </p>
              <p className="mt-2 text-sm">{explainLine(line, r)}</p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <caption className="sr-only">
                    Model options for line {i + 1}, your model first, then cheapest alternatives
                  </caption>
                  <thead>
                    <tr className="border-b border-neutral-400">
                      <th scope="col" className="py-2 pr-3">Model</th>
                      <th scope="col" className="py-2 pr-3">List cost / month</th>
                      <th scope="col" className="py-2 pr-3">Quality tier</th>
                      <th scope="col" className="py-2">Trade-off</th>
                    </tr>
                  </thead>
                  <tbody>
                    {options.map((o) => (
                      <tr key={o.modelId} className="border-b border-neutral-700/40 align-top">
                        <th scope="row" className="py-2 pr-3 font-medium">
                          {o.name}
                          <span className="block text-xs font-normal opacity-80">{o.provider}</span>
                        </th>
                        <td className="py-2 pr-3">{fmt(o.cost)}</td>
                        <td className="py-2 pr-3">{o.tier ? TIER_LABEL[o.tier] : "No placement"}</td>
                        <td className="py-2">{o.tradeoff}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          );
        })}
      </div>

      {guessedCount > 0 && (
        <p className="rounded-md bg-amber-100 p-3 text-sm text-amber-900">
          {guessedCount} of the values behind this estimate were guessed by the AI and not changed
          by you. Large savings may come from those guesses, so check them first.
        </p>
      )}

      <p className="text-xs opacity-80">
        Estimates use published list prices and stated assumptions. Quality tiers come from public
        leaderboards where they cover a model. They are not a quote.
      </p>
    </section>
  );
}