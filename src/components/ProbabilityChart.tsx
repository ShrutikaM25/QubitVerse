"use client";

import type { SimulateResult } from "@/lib/api";

interface Props {
  result: SimulateResult | null;
}

export function ProbabilityChart({ result }: Props) {
  if (!result || Object.keys(result.probabilities).length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-500">
        Run a simulation to see measurement probabilities
      </div>
    );
  }

  const entries = Object.entries(result.probabilities).sort(([a], [b]) => b.localeCompare(a));
  const maxProb = Math.max(...entries.map(([, p]) => p));

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-slate-300">Measurement Probabilities</h3>
      <div className="space-y-2">
        {entries.map(([bitstring, prob]) => (
          <div key={bitstring} className="flex items-center gap-3">
            <code className="w-16 shrink-0 text-xs text-cyan-300">|{bitstring}⟩</code>
            <div className="relative h-6 flex-1 overflow-hidden rounded bg-slate-800">
              <div
                className="absolute inset-y-0 left-0 rounded bg-gradient-to-r from-violet-600 to-cyan-500 transition-all"
                style={{ width: `${(prob / maxProb) * 100}%` }}
              />
            </div>
            <span className="w-14 text-right text-xs text-slate-400">{(prob * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
      {result.counts && (
        <div className="mt-4 rounded-lg bg-slate-900/60 p-3">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Raw Counts</p>
          <pre className="overflow-x-auto text-xs text-slate-300">
            {JSON.stringify(result.counts, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
