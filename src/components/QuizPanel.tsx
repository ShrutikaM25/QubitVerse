"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CircuitDefinition } from "@/lib/circuit";
import { fetchQuiz, gradeQuiz, type Quiz } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface Props {
  quizId: string;
}

export function QuizPanel({ quizId }: Props) {
  const { user } = useAuth();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [circuits, setCircuits] = useState<Record<string, CircuitDefinition>>({});
  const [result, setResult] = useState<{
    score: number;
    correct: number;
    total: number;
    passed: boolean;
    results: { id: string; type: string; correct: boolean; message?: string; correct_index?: number }[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void fetchQuiz(quizId).then(setQuiz).catch(() => setQuiz(null));
  }, [quizId]);

  if (!quiz) {
    return <p className="text-sm text-slate-500">Loading quiz…</p>;
  }

  const submit = async () => {
    if (!user) {
      setError("Sign in to submit and save your score.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const graded = await gradeQuiz(quizId, answers, circuits);
      setResult(graded);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Grading failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 rounded-2xl border border-violet-500/30 bg-slate-900/60 p-6">
      <h2 className="text-xl font-semibold text-white">{quiz.title}</h2>
      <p className="mt-1 text-sm text-slate-400">Pass at {Math.round(quiz.pass_score * 100)}%. Circuit questions are auto-graded on the simulator.</p>

      <div className="mt-6 space-y-8">
        {quiz.questions.map((q, index) => (
          <div key={q.id}>
            <p className="font-medium text-white">
              {index + 1}. {q.prompt}
            </p>
            {q.type === "mcq" && q.options && (
              <div className="mt-3 space-y-2">
                {q.options.map((opt, i) => {
                  const graded = result?.results.find((r) => r.id === q.id);
                  const selected = answers[q.id] === i;
                  let extra = "border-slate-700";
                  if (graded) {
                    if (graded.correct_index === i) extra = "border-emerald-500 bg-emerald-950/40";
                    else if (selected) extra = "border-rose-500 bg-rose-950/30";
                  } else if (selected) extra = "border-violet-500";
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: i }))}
                      className={`block w-full rounded-lg border px-3 py-2 text-left text-sm text-slate-200 ${extra}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}
            {q.type === "circuit" && (
              <CircuitQuestion
                value={circuits[q.id]}
                onChange={(c) => setCircuits((prev) => ({ ...prev, [q.id]: c }))}
                message={result?.results.find((r) => r.id === q.id)?.message}
                correct={result?.results.find((r) => r.id === q.id)?.correct}
              />
            )}
          </div>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-rose-400">{error}</p>}
      {!user && (
        <p className="mt-4 text-sm text-slate-400">
          <Link href="/login" className="text-violet-400 hover:text-violet-300">
            Sign in
          </Link>{" "}
          to submit this quiz and record progress.
        </p>
      )}

      <button
        type="button"
        onClick={() => void submit()}
        disabled={loading}
        className="mt-6 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? "Grading…" : "Submit for auto-grade"}
      </button>

      {result && (
        <div
          className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
            result.passed
              ? "border-emerald-700 bg-emerald-950/40 text-emerald-200"
              : "border-amber-700 bg-amber-950/40 text-amber-200"
          }`}
        >
          Score {result.correct}/{result.total} ({Math.round(result.score * 100)}%).{" "}
          {result.passed ? "Passed — lesson marked complete." : "Try again after reviewing the explanations."}
        </div>
      )}
    </div>
  );
}

function CircuitQuestion({
  value,
  onChange,
  message,
  correct,
}: {
  value?: CircuitDefinition;
  onChange: (c: CircuitDefinition) => void;
  message?: string;
  correct?: boolean;
}) {
  const n = value?.num_qubits ?? 2;
  const ops = value?.operations ?? [];

  const setOps = (operations: CircuitDefinition["operations"], qubits = n) => {
    onChange({ num_qubits: qubits, operations });
  };

  return (
    <div className="mt-3 space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setOps([{ gate: "h", qubits: [0] }], 1)}
          className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-300"
        >
          Template: H
        </button>
        <button
          type="button"
          onClick={() =>
            setOps(
              [
                { gate: "h", qubits: [0] },
                { gate: "cx", qubits: [0, 1] },
              ],
              2,
            )
          }
          className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-300"
        >
          Template: Bell
        </button>
        <button type="button" onClick={() => setOps([], n)} className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-300">
          Clear
        </button>
      </div>
      <p className="font-mono text-xs text-cyan-300">
        {ops.length === 0
          ? "No gates yet — pick a template or add H / CNOT below."
          : ops.map((op) => `${op.gate}(${op.qubits.join(",")})`).join(" → ")}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOps([...ops, { gate: "h", qubits: [0] }], Math.max(n, 1))}
          className="rounded bg-violet-800 px-2 py-1 text-xs text-white"
        >
          + H q0
        </button>
        <button
          type="button"
          onClick={() => setOps([...ops, { gate: "x", qubits: [0] }], Math.max(n, 1))}
          className="rounded bg-rose-800 px-2 py-1 text-xs text-white"
        >
          + X q0
        </button>
        <button
          type="button"
          onClick={() => setOps([...ops, { gate: "cx", qubits: [0, 1] }], Math.max(n, 2))}
          className="rounded bg-cyan-800 px-2 py-1 text-xs text-white"
        >
          + CNOT
        </button>
      </div>
      {message && (
        <p className={`text-xs ${correct ? "text-emerald-400" : "text-rose-400"}`}>{message}</p>
      )}
    </div>
  );
}
