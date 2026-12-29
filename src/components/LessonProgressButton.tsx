"use client";

import { useState } from "react";
import Link from "next/link";
import { markLessonComplete } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function LessonProgressButton({ moduleId, lessonId }: { moduleId: string; lessonId: string }) {
  const { user } = useAuth();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <p className="text-sm text-slate-500">
        <Link href="/login" className="text-violet-400">
          Sign in
        </Link>{" "}
        to track this lesson.
      </p>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          void markLessonComplete(moduleId, lessonId)
            .then(() => {
              setDone(true);
              setError(null);
            })
            .catch((err) => setError(err instanceof Error ? err.message : "Could not save"));
        }}
        className="rounded-lg border border-emerald-700 px-3 py-2 text-sm text-emerald-200 hover:bg-emerald-950/50"
      >
        {done ? "Marked complete" : "Mark lesson complete"}
      </button>
      {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
    </div>
  );
}
