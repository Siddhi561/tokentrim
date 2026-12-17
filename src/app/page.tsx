import WorkloadForm from "@/components/WorkloadForm";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">TokenTrim</h1>
      <p className="mt-2 opacity-80">
        Find out how much you could save on your LLM API bill. No login needed.
      </p>
      <div className="mt-8">
        <WorkloadForm />
      </div>
    </main>
  );
}