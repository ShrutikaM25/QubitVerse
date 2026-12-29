from qiskit import QuantumCircuit, transpile
from qiskit.quantum_info import Pauli, Statevector
from qiskit_aer import AerSimulator

from app.models.schemas import Amplitude, BlochVector, CircuitDefinition, GateOperation


def _apply_gate(qc: QuantumCircuit, op: GateOperation) -> None:
    gate = op.gate
    qubits = op.qubits
    params = op.params

    if gate == "h":
        qc.h(qubits[0])
    elif gate == "x":
        qc.x(qubits[0])
    elif gate == "y":
        qc.y(qubits[0])
    elif gate == "z":
        qc.z(qubits[0])
    elif gate == "s":
        qc.s(qubits[0])
    elif gate == "t":
        qc.t(qubits[0])
    elif gate == "sdg":
        qc.sdg(qubits[0])
    elif gate == "tdg":
        qc.tdg(qubits[0])
    elif gate == "rx":
        qc.rx(params[0] if params else 0.0, qubits[0])
    elif gate == "ry":
        qc.ry(params[0] if params else 0.0, qubits[0])
    elif gate == "rz":
        qc.rz(params[0] if params else 0.0, qubits[0])
    elif gate == "cx":
        qc.cx(qubits[0], qubits[1])
    elif gate == "cz":
        qc.cz(qubits[0], qubits[1])
    elif gate == "measure":
        if qc.num_clbits > qubits[0]:
            qc.measure(qubits[0], qubits[0])
    elif gate == "barrier":
        qc.barrier(qubits)


def build_unitary_circuit(definition: CircuitDefinition) -> QuantumCircuit:
    qc = QuantumCircuit(definition.num_qubits)
    for op in definition.operations:
        if op.gate in {"measure"}:
            continue
        _apply_gate(qc, op)
    return qc


def build_qiskit_circuit(definition: CircuitDefinition) -> QuantumCircuit:
    num_classical = definition.num_classical or definition.num_qubits
    qc = QuantumCircuit(definition.num_qubits, num_classical)

    for op in definition.operations:
        _apply_gate(qc, op)

    if not any(op.gate == "measure" for op in definition.operations):
        qc.measure(list(range(definition.num_qubits)), list(range(num_classical)))

    return qc


def circuit_to_code(definition: CircuitDefinition, include_measure: bool = True) -> str:
    n = definition.num_qubits
    c = definition.num_classical or n
    lines = [
        "from qiskit import QuantumCircuit",
        "from qiskit_aer import AerSimulator",
        "",
        f"qc = QuantumCircuit({n}, {c})",
    ]

    for op in definition.operations:
        gate = op.gate
        qubits = op.qubits
        params = op.params

        if gate in {"h", "x", "y", "z", "s", "t", "sdg", "tdg"}:
            lines.append(f"qc.{gate}({qubits[0]})")
        elif gate in {"rx", "ry", "rz"}:
            angle = params[0] if params else 0.0
            lines.append(f"qc.{gate}({angle}, {qubits[0]})")
        elif gate == "cx":
            lines.append(f"qc.cx({qubits[0]}, {qubits[1]})")
        elif gate == "cz":
            lines.append(f"qc.cz({qubits[0]}, {qubits[1]})")
        elif gate == "measure":
            lines.append(f"qc.measure({qubits[0]}, {qubits[0]})")
        elif gate == "barrier":
            lines.append(f"qc.barrier({', '.join(str(q) for q in qubits)})")

    if include_measure and not any(op.gate == "measure" for op in definition.operations):
        lines.append(f"qc.measure(list(range({n})), list(range({n})))")

    lines.extend(
        [
            "",
            "result = AerSimulator().run(qc, shots=1024).result()",
            "print(result.get_counts())",
        ]
    )
    return "\n".join(lines)


def bloch_from_statevector(sv: Statevector, num_qubits: int) -> list[BlochVector]:
    vectors: list[BlochVector] = []
    for i in range(num_qubits):
        # Qiskit Pauli strings are little-endian: rightmost char is qubit 0.
        def pauli_at(axis: str) -> Pauli:
            chars = ["I"] * num_qubits
            chars[num_qubits - 1 - i] = axis
            return Pauli("".join(chars))

        x = float(sv.expectation_value(pauli_at("X")).real)
        y = float(sv.expectation_value(pauli_at("Y")).real)
        z = float(sv.expectation_value(pauli_at("Z")).real)
        vectors.append(BlochVector(qubit=i, x=round(x, 6), y=round(y, 6), z=round(z, 6)))
    return vectors


def run_simulation(
    definition: CircuitDefinition,
    shots: int,
    return_statevector: bool = False,
) -> tuple[dict[str, int], dict[str, float], list[Amplitude] | None, list[BlochVector]]:
    unitary = build_unitary_circuit(definition)
    sv = Statevector.from_instruction(unitary)
    bloch = bloch_from_statevector(sv, definition.num_qubits)

    amplitudes: list[Amplitude] | None = None
    if return_statevector:
        amplitudes = [
            Amplitude(real=round(float(amp.real), 8), imag=round(float(amp.imag), 8))
            for amp in sv.data
        ]

    qc = build_qiskit_circuit(definition)
    simulator = AerSimulator()
    transpiled = transpile(qc, simulator)
    result = simulator.run(transpiled, shots=shots).result()
    counts = {str(k): int(v) for k, v in result.get_counts(transpiled).items()}

    total = sum(counts.values()) or 1
    probabilities = {bitstring: count / total for bitstring, count in counts.items()}

    return counts, probabilities, amplitudes, bloch
