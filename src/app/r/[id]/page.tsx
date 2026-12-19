import Link from "next/link";
import { notFound } from "next/navigation";
import Results from "@/components/Results";
import { analyzeWorkload } from "@/lib/engine/analyze";
import { REPORT_ID } from "@/lib/report/schema";
import { getSupabase } from "@/lib/supabase";
import { workloadSchema } from "@/lib/workload/schema";

export default async function PublicReport({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!REPORT_ID.test(id)) notFound();

  // Only the reports table is read here. Emails and companies live in leads and never reach this page.
  const { data } = await getSupabase().from("reports").select("lines").eq("id", id).maybeSingle();
  const lines = workloadSchema.safeParse(data?.lines);
  if (!lines.success) notFound();

  const result = analyzeWorkload(lines.data);
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">TokenTrim report</h1>
      <p className="mt-2 opacity-80">
        A shared estimate of LLM API savings. Numbers use list prices on the day this page loads.
      </p>
      <div className="mt-8">
        <Results lines={lines.data} result={result} guessedCount={0} />
      </div>
      <p className="mt-8">
        <Link href="/" className="underline">
          Check your own LLM bill
        </Link>
      </p>
    </main>
  );
}