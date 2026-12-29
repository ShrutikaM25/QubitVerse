import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { fetchModule } from "@/lib/api";

interface Props {
  params: Promise<{ moduleId: string }>;
}

export default async function ModulePage({ params }: Props) {
  const { moduleId } = await params;

  let module;
  try {
    module = await fetchModule(moduleId);
  } catch {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link href="/learn" className="text-sm text-violet-400 hover:text-violet-300">
          ← All modules
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-white">{module.title}</h1>
        <p className="mt-2 text-slate-400">{module.description}</p>

        <div className="mt-8 space-y-3">
          {module.lessons.map((lesson: { id: string; title: string; summary: string }, index: number) => (
            <Link
              key={lesson.id}
              href={`/learn/${moduleId}/${lesson.id}`}
              className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-violet-500/50"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-950 text-sm font-medium text-violet-300">
                {index + 1}
              </span>
              <div>
                <h2 className="font-medium text-white">{lesson.title}</h2>
                <p className="text-sm text-slate-400">{lesson.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
