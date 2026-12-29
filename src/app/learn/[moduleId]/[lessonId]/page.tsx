import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Navbar } from "@/components/Navbar";
import { LessonProgressButton } from "@/components/LessonProgressButton";
import { QuizPanel } from "@/components/QuizPanel";
import { fetchLesson, fetchModule } from "@/lib/api";

interface Props {
  params: Promise<{ moduleId: string; lessonId: string }>;
}

export default async function LessonPage({ params }: Props) {
  const { moduleId, lessonId } = await params;

  let lesson;
  let module;
  try {
    [lesson, module] = await Promise.all([
      fetchLesson(moduleId, lessonId),
      fetchModule(moduleId),
    ]);
  } catch {
    notFound();
  }

  const lessonIndex = module.lessons.findIndex((l: { id: string }) => l.id === lessonId);
  const prevLesson = lessonIndex > 0 ? module.lessons[lessonIndex - 1] : null;
  const nextLesson = lessonIndex < module.lessons.length - 1 ? module.lessons[lessonIndex + 1] : null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Link href={`/learn/${moduleId}`} className="text-sm text-violet-400 hover:text-violet-300">
          ← {module.title}
        </Link>
        <article className="prose prose-invert mt-6 max-w-none prose-headings:text-white prose-a:text-violet-400 prose-code:text-cyan-300">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{lesson.content}</ReactMarkdown>
        </article>

        {lesson.id.startsWith("quiz-") && <QuizPanel quizId={lesson.id} />}

        <div className="mt-8">
          <LessonProgressButton moduleId={moduleId} lessonId={lessonId} />
        </div>

        <div className="mt-10 flex justify-between gap-4 border-t border-slate-800 pt-6">
          {prevLesson ? (
            <Link
              href={`/learn/${moduleId}/${prevLesson.id}`}
              className="text-sm text-slate-400 hover:text-white"
            >
              ← {prevLesson.title}
            </Link>
          ) : (
            <span />
          )}
          {nextLesson ? (
            <Link
              href={`/learn/${moduleId}/${nextLesson.id}`}
              className="text-sm text-violet-400 hover:text-violet-300"
            >
              {nextLesson.title} →
            </Link>
          ) : (
            <Link href="/lab" className="text-sm text-cyan-400 hover:text-cyan-300">
              Try in Circuit Lab →
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
