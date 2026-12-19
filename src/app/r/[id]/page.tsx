import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Results from "@/components/Results";
import { loadReport } from "@/lib/report/load";
import { shareSummary } from "@/lib/report/summary";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await loadReport(id).catch(() => null);
  if (!report) return { title: "Report not found" };
  const s = shareSummary(report.result.monthlySaving, report.result.annualSaving);
  return {
    title: s.title,
    description: s.description,
    openGraph: { title: s.title, description: s.description, type: "website" },
    twitter: { card: "summary_large_image", title: s.title, description: s.description },
  };
}

export default async function PublicReport({ params }: Props) {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">TokenTrim report</h1>
      <p className="mt-2 opacity-80">
        A shared estimate of LLM API savings. Numbers use list prices on the day this page loads.
      </p>
      <div className="mt-8">
        <Results lines={report.lines} result={report.result} guessedCount={0} />
      </div>
      <p className="mt-8">
        <Link href="/" className="underline">
          Check your own LLM bill
        </Link>
      </p>
    </main>
  );
}