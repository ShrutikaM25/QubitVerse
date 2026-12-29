import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { fetchModules, type ModuleSummary } from "@/lib/api";

export default async function LearnPage() {
  let modules: ModuleSummary[] = [];
  try {
    modules = await fetchModules();
  } catch {
    modules = [];
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-white">Learning Modules</h1>
        <p className="mt-2 text-slate-400">
          Structured curriculum covering quantum fundamentals through standard algorithms.
        </p>

        {modules.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-500">
            Could not load modules. Start the backend API on port 8000.
          </div>
        ) : (
          <div className="mt-8 grid gap-4">
            {modules.map((module) => (
              <Link
                key={module.id}
                href={`/learn/${module.id}`}
                className="block rounded-xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-violet-500/50"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-white">{module.title}</h2>
                    <p className="mt-2 text-sm text-slate-400">{module.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-slate-700 px-3 py-1 text-xs capitalize text-slate-300">
                    {module.difficulty}
                  </span>
                </div>
                <p className="mt-4 text-xs text-slate-500">{module.lesson_count} lessons</p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
