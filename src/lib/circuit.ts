export type GateType =
  | "h"
  | "x"
  | "y"
  | "z"
  | "s"
  | "t"
  | "sdg"
  | "tdg"
  | "rx"
  | "ry"
  | "rz"
  | "cx"
  | "cz"
  | "measure"
  | "barrier";

export interface GateOperation {
  gate: GateType;
  qubits: number[];
  params?: number[];
}

export interface CircuitDefinition {
  num_qubits: number;
  num_classical?: number;
  operations: GateOperation[];
}

export function circuitToQiskit(circuit: CircuitDefinition): string {
  const n = circuit.num_qubits;
  const c = circuit.num_classical || n;
  const lines = [
    "from qiskit import QuantumCircuit",
    "from qiskit_aer import AerSimulator",
    "",
    `qc = QuantumCircuit(${n}, ${c})`,
  ];

  for (const op of circuit.operations) {
    const q = op.qubits;
    const p = op.params ?? [];
    if (["h", "x", "y", "z", "s", "t", "sdg", "tdg"].includes(op.gate)) {
      lines.push(`qc.${op.gate}(${q[0]})`);
    } else if (["rx", "ry", "rz"].includes(op.gate)) {
      lines.push(`qc.${op.gate}(${p[0] ?? 0}, ${q[0]})`);
    } else if (op.gate === "cx") {
      lines.push(`qc.cx(${q[0]}, ${q[1]})`);
    } else if (op.gate === "cz") {
      lines.push(`qc.cz(${q[0]}, ${q[1]})`);
    } else if (op.gate === "measure") {
      lines.push(`qc.measure(${q[0]}, ${q[0]})`);
    } else if (op.gate === "barrier") {
      lines.push(`qc.barrier(${q.join(", ")})`);
    }
  }

  if (!circuit.operations.some((op) => op.gate === "measure")) {
    lines.push(`qc.measure(list(range(${n})), list(range(${n})))`);
  }

  lines.push("", "result = AerSimulator().run(qc, shots=1024).result()", "print(result.get_counts())");
  return lines.join("\n");
}
