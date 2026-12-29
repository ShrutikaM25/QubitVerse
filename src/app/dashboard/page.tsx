"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { fetchProgress, type ProgressSummary } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function DashboardPage() {
  const { user, ready } = useAuth();
  const [progress, setProgress] = useState<ProgressSummary | null>(null);

  useEffect(() => {
    if (!user) return;
    void fetchProgress()
      .then(setProgress)
      .catch(() => setProgress(null));
  }, [user]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="mt-2 text-slate-400">
          {user ? `Welcome back, ${user.name}.` : "Sign in to persist progress, quiz scores, and saved circuits."}
        </p>

        {!ready ? null : !user ? (
          <div className="mt-8 rounded-xl border border-slate-800 p-6">
            <Link href="/login" className="text-violet-400 hover:text-violet-300">
              Sign in
            </Link>{" "}
            or{" "}
            <Link href="/register" className="text-violet-400 hover:text-violet-300">
              create an account
            </Link>{" "}
            to track learning.
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Lessons completed", value: String(progress?.lessons_completed ?? 0) },
                { label: "Circuits simulated", value: String(progress?.user.simulation_count ?? user.simulation_count) },
                { label: "Quizzes passed", value: String(progress?.quizzes.filter((q) => q.passed).length ?? 0) },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-1 text-3xl font-bold text-white">{stat.value}</p>
                </div>
              ))}
            </div>

            <section className="mt-10">
              <h2 className="text-lg font-semibold text-white">Module progress</h2>
              <div className="mt-4 space-y-4">
                {(progress?.modules ?? []).map((item) => (
                  <Link
                    key={item.id}
                    href={`/learn/${item.id}`}
                    className="block rounded-xl border border-slate-800 bg-slate-900/50 p-4 hover:border-violet-500/40"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-white">{item.title}</p>
                      <span className="text-sm text-slate-400">
                        {item.completed}/{item.total} lessons
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}

        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            href="/learn"
            className="rounded-xl border border-violet-500/30 bg-violet-950/20 p-6 transition hover:border-violet-400"
          >
            <h3 className="font-semibold text-violet-200">Continue learning</h3>
            <p className="mt-2 text-sm text-slate-400">Pick up the curriculum and auto-graded quizzes.</p>
          </Link>
          <Link
            href="/lab"
            className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-6 transition hover:border-cyan-400"
          >
            <h3 className="font-semibold text-cyan-200">Open Circuit Lab</h3>
            <p className="mt-2 text-sm text-slate-400">Design, code, simulate, and save circuits.</p>
          </Link>
        </section>
      </main>
    </div>
  );
}
