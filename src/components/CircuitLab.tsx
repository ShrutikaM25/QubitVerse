"use client";

import { useEffect, useMemo, useState } from "react";
import type { CircuitDefinition, GateOperation, GateType, SavedCircuit, SimulateResult } from "@/lib/api";
import {
  deleteCircuit,
  listCircuits,
  parseCircuitCode,
  saveCircuit,
  simulateCircuit,
} from "@/lib/api";
import { circuitToQiskit } from "@/lib/circuit";
import { useAuth } from "@/lib/auth";
import { ProbabilityChart } from "./ProbabilityChart";
import { BlochSpherePanel } from "./BlochSphere";
import { CodeEditor } from "./CodeEditor";

const SINGLE_QUBIT_GATES: { gate: GateType; label: string; color: string }[] = [
  { gate: "h", label: "H", color: "bg-violet-600" },
  { gate: "x", label: "X", color: "bg-rose-600" },
  { gate: "y", label: "Y", color: "bg-amber-600" },
  { gate: "z", label: "Z", color: "bg-emerald-600" },
  { gate: "s", label: "S", color: "bg-sky-600" },
  { gate: "t", label: "T", color: "bg-indigo-600" },
  { gate: "rx", label: "RX", color: "bg-orange-600" },
  { gate: "ry", label: "RY", color: "bg-pink-600" },
  { gate: "rz", label: "RZ", color: "bg-teal-600" },
];

const TWO_QUBIT_GATES: { gate: GateType; label: string }[] = [
  { gate: "cx", label: "CNOT" },
  { gate: "cz", label: "CZ" },
];

const TEMPLATES: { name: string; circuit: CircuitDefinition }[] = [
  {
    name: "Superposition",
    circuit: { num_qubits: 1, operations: [{ gate: "h", qubits: [0] }] },
  },
  {
    name: "Bell State",
    circuit: {
      num_qubits: 2,
      operations: [
        { gate: "h", qubits: [0] },
        { gate: "cx", qubits: [0, 1] },
      ],
    },
  },
  {
    name: "GHZ (3-qubit)",
    circuit: {
      num_qubits: 3,
      operations: [
        { gate: "h", qubits: [0] },
        { gate: "cx", qubits: [0, 1] },
        { gate: "cx", qubits: [0, 2] },
      ],
    },
  },
];

function defaultCircuit(): CircuitDefinition {
  return { num_qubits: 2, num_classical: 2, operations: [] };
}

export function CircuitLab() {
  const { user } = useAuth();
  const [circuit, setCircuit] = useState<CircuitDefinition>(defaultCircuit);
  const [code, setCode] = useState(circuitToQiskit(defaultCircuit()));
  const [codeDirty, setCodeDirty] = useState(false);
  const [selectedGate, setSelectedGate] = useState<GateType>("h");
  const [rotationAngle, setRotationAngle] = useState(Math.PI / 2);
  const [shots, setShots] = useState(1024);
  const [result, setResult] = useState<SimulateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveName, setSaveName] = useState("My circuit");
  const [saved, setSaved] = useState<SavedCircuit[]>([]);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!codeDirty) setCode(circuitToQiskit(circuit));
  }, [circuit, codeDirty]);

  useEffect(() => {
    if (!user) return;
    void listCircuits()
      .then(setSaved)
      .catch(() => setSaved([]));
  }, [user]);

  const columns = useMemo(() => {
    const maxCol = Math.max(circuit.operations.length, 4);
    return Array.from({ length: maxCol + 2 }, (_, i) => i);
  }, [circuit.operations.length]);

  const addGateAt = (column: number, qubit: number) => {
    setCodeDirty(false);
    setCircuit((prev) => {
      const ops = [...prev.operations];
      const op: GateOperation = { gate: selectedGate, qubits: [qubit] };

      if (selectedGate === "cx" || selectedGate === "cz") {
        op.qubits = [Math.min(qubit, prev.num_qubits - 1), Math.min(qubit + 1, prev.num_qubits - 1)];
        if (op.qubits[0] === op.qubits[1]) return prev;
      } else if (["rx", "ry", "rz"].includes(selectedGate)) {
        op.params = [rotationAngle];
      }

      ops.splice(column, 0, op);
      return { ...prev, operations: ops };
    });
  };

  const removeGate = (index: number) => {
    setCodeDirty(false);
    setCircuit((prev) => ({
      ...prev,
      operations: prev.operations.filter((_, i) => i !== index),
    }));
  };

  const applyCircuit = (next: CircuitDefinition) => {
    setCodeDirty(false);
    setCircuit({
      ...next,
      num_classical: next.num_classical || next.num_qubits,
    });
  };

  const runSimulation = async () => {
    setLoading(true);
    setError(null);
    try {
      const simResult = await simulateCircuit(circuit, shots);
      setResult(simResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulation failed");
    } finally {
      setLoading(false);
    }
  };

  const importCode = async () => {
    setLoading(true);
    setError(null);
    try {
      const parsed = await parseCircuitCode(code);
      applyCircuit(parsed.circuit);
      setSaveMessage("Imported code onto the canvas");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setLoading(false);
    }
  };

  const persist = async () => {
    if (!user) {
      setError("Sign in to save circuits");
      return;
    }
    try {
      const row = await saveCircuit(saveName, circuit);
      setSaved((prev) => [row, ...prev.filter((c) => c.id !== row.id)]);
      setSaveMessage(`Saved “${row.name}”`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[280px_1fr_300px]">
        <aside className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <div>
            <h3 className="mb-2 text-sm font-semibold text-white">Single-Qubit Gates</h3>
            <div className="grid grid-cols-3 gap-2">
              {SINGLE_QUBIT_GATES.map(({ gate, label, color }) => (
                <button
                  key={gate}
                  type="button"
                  onClick={() => setSelectedGate(gate)}
                  className={`rounded-lg px-2 py-2 text-xs font-bold text-white transition ${
                    selectedGate === gate ? "ring-2 ring-cyan-400 " + color : color + " opacity-80 hover:opacity-100"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {["rx", "ry", "rz"].includes(selectedGate) && (
            <div>
              <label className="mb-1 block text-xs text-slate-400">Rotation angle (rad)</label>
              <input
                type="range"
                min={0}
                max={6.28}
                step={0.01}
                value={rotationAngle}
                onChange={(e) => setRotationAngle(Number(e.target.value))}
                className="w-full"
              />
              <p className="mt-1 text-xs text-slate-500">{rotationAngle.toFixed(2)} rad</p>
            </div>
          )}

          <div>
            <h3 className="mb-2 text-sm font-semibold text-white">Two-Qubit Gates</h3>
            <div className="flex gap-2">
              {TWO_QUBIT_GATES.map(({ gate, label }) => (
                <button
                  key={gate}
                  type="button"
                  onClick={() => setSelectedGate(gate)}
                  className={`flex-1 rounded-lg border px-2 py-2 text-xs font-medium transition ${
                    selectedGate === gate
                      ? "border-cyan-400 bg-cyan-950 text-cyan-200"
                      : "border-slate-700 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-white">Templates</h3>
            <div className="space-y-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => applyCircuit(t.circuit)}
                  className="w-full rounded-lg border border-slate-700 px-3 py-2 text-left text-xs text-slate-300 hover:border-violet-500 hover:text-white"
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Qubits</label>
            <input
              type="number"
              min={1}
              max={8}
              value={circuit.num_qubits}
              onChange={(e) => {
                setCodeDirty(false);
                setCircuit((prev) => ({
                  ...prev,
                  num_qubits: Number(e.target.value),
                  num_classical: Number(e.target.value),
                }));
              }}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          {user && (
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <h3 className="text-sm font-semibold text-white">Saved circuits</h3>
              <input
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                placeholder="Circuit name"
              />
              <button
                type="button"
                onClick={() => void persist()}
                className="w-full rounded-lg bg-violet-700 px-3 py-2 text-xs font-medium text-white hover:bg-violet-600"
              >
                Save current circuit
              </button>
              <div className="max-h-40 space-y-1 overflow-y-auto">
                {saved.map((item) => (
                  <div key={item.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => applyCircuit(item.circuit)}
                      className="flex-1 truncate rounded border border-slate-800 px-2 py-1 text-left text-xs text-slate-300 hover:border-violet-500"
                    >
                      {item.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteCircuit(item.id).then(() =>
                          setSaved((prev) => prev.filter((c) => c.id !== item.id)),
                        );
                      }}
                      className="rounded px-1 text-xs text-rose-400 hover:text-rose-300"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white">Circuit Canvas</h2>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={128}
                max={10000}
                step={128}
                value={shots}
                onChange={(e) => setShots(Number(e.target.value))}
                className="w-24 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-sm text-white"
              />
              <span className="text-xs text-slate-500">shots</span>
              <button
                type="button"
                onClick={() => applyCircuit(defaultCircuit())}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:border-slate-500"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => void runSimulation()}
                disabled={loading}
                className="rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {loading ? "Running…" : "Run Simulation"}
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-rose-800 bg-rose-950/50 px-3 py-2 text-sm text-rose-300">
              {error}
            </div>
          )}
          {saveMessage && !error && (
            <div className="mb-4 rounded-lg border border-emerald-800 bg-emerald-950/40 px-3 py-2 text-sm text-emerald-300">
              {saveMessage}
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#070b14] p-4">
            <div className="min-w-[640px]">
              {Array.from({ length: circuit.num_qubits }).map((_, qubit) => (
                <div key={qubit} className="relative flex h-16 items-center">
                  <span className="absolute -left-1 w-8 font-mono text-xs text-cyan-400">q{qubit}</span>
                  <div className="ml-8 flex flex-1 items-center">
                    <div className="h-px flex-1 bg-slate-600" />
                    {columns.map((col) => {
                      const opIndex = col < circuit.operations.length ? col : -1;
                      const op = opIndex >= 0 ? circuit.operations[opIndex] : null;
                      const isGateHere = Boolean(op && op.qubits.includes(qubit));
                      const isControl = op?.gate === "cx" && op.qubits[0] === qubit;
                      const isTarget = op?.gate === "cx" && op.qubits[1] === qubit;

                      return (
                        <button
                          key={col}
                          type="button"
                          onClick={() => {
                            if (isGateHere && opIndex >= 0) removeGate(opIndex);
                            else addGateAt(col, qubit);
                          }}
                          className="relative mx-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-700/80 transition hover:border-violet-500 hover:bg-violet-950/30"
                          title={isGateHere ? "Click to remove gate" : `Place ${selectedGate.toUpperCase()}`}
                        >
                          {isGateHere && op && (
                            <>
                              {isControl && (
                                <span className="h-3 w-3 rounded-full bg-white ring-2 ring-violet-400" />
                              )}
                              {isTarget && (
                                <span className="rounded border-2 border-cyan-400 px-1 text-[10px] font-bold text-cyan-300">
                                  X
                                </span>
                              )}
                              {!isControl && !isTarget && (
                                <span className="rounded bg-violet-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                  {op.gate.toUpperCase()}
                                </span>
                              )}
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Click a cell to place the selected gate. Click an existing gate to remove it. Code stays in sync until you
              edit the editor, then use Import.
            </p>
          </div>
        </section>

        <aside className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <BlochSpherePanel vectors={result?.bloch ?? []} />
          <ProbabilityChart result={result} />
        </aside>
      </div>

      <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">Qiskit editor</h2>
            <p className="text-xs text-slate-500">Visual builder writes this code. Edit it, then import back onto the canvas.</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setCodeDirty(false);
                setCode(circuitToQiskit(circuit));
              }}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:border-slate-500"
            >
              Sync from canvas
            </button>
            <button
              type="button"
              onClick={() => void importCode()}
              className="rounded-lg bg-cyan-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-cyan-600"
            >
              Import to canvas
            </button>
          </div>
        </div>
        <CodeEditor
          value={code}
          onChange={(next) => {
            setCodeDirty(true);
            setCode(next);
          }}
        />
      </section>
    </div>
  );
}
