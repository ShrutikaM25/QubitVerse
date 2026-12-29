import ast
import re

from app.models.schemas import CircuitDefinition, GateOperation

SUPPORTED = {
    "h", "x", "y", "z", "s", "t", "sdg", "tdg",
    "rx", "ry", "rz", "cx", "cz", "measure", "barrier",
}


class CodeParseError(ValueError):
    pass


def _literal(node: ast.AST) -> float | int | list | None:
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        val = _literal(node.operand)
        if isinstance(val, (int, float)):
            return -val
    if isinstance(node, ast.List):
        return [_literal(elt) for elt in node.elts]
    if isinstance(node, ast.Name) and node.id == "pi":
        return 3.141592653589793
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Div):
        left, right = _literal(node.left), _literal(node.right)
        if isinstance(left, (int, float)) and isinstance(right, (int, float)) and right:
            return left / right
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Mult):
        left, right = _literal(node.left), _literal(node.right)
        if isinstance(left, (int, float)) and isinstance(right, (int, float)):
            return left * right
    if isinstance(node, ast.Attribute) and node.attr == "pi":
        return 3.141592653589793
    return None


def parse_qiskit_code(source: str) -> CircuitDefinition:
    """Parse a restricted subset of Qiskit circuit construction into CircuitDefinition."""
    cleaned = source.replace("\r\n", "\n")
    try:
        tree = ast.parse(cleaned)
    except SyntaxError as exc:
        raise CodeParseError(f"Invalid Python: {exc.msg}") from exc

    num_qubits = 0
    num_classical = 0
    operations: list[GateOperation] = []
    circuit_names: set[str] = set()

    for node in tree.body:
        if not isinstance(node, ast.Assign) or not node.targets:
            continue
        target = node.targets[0]
        if not isinstance(target, ast.Name):
            continue
        value = node.value
        if (
            isinstance(value, ast.Call)
            and isinstance(value.func, ast.Name)
            and value.func.id == "QuantumCircuit"
        ):
            args = [_literal(a) for a in value.args]
            if args and isinstance(args[0], (int, float)):
                num_qubits = int(args[0])
            if len(args) > 1 and isinstance(args[1], (int, float)):
                num_classical = int(args[1])
            circuit_names.add(target.id)

    if not circuit_names:
        circuit_names.add("qc")

    for node in ast.walk(tree):
        if not isinstance(node, ast.Call) or not isinstance(node.func, ast.Attribute):
            continue
        owner = node.func.value
        if not isinstance(owner, ast.Name) or owner.id not in circuit_names:
            continue
        gate = node.func.attr.lower()
        if gate in {"measure_all", "draw"}:
            continue
        if gate not in SUPPORTED:
            continue

        args = node.args
        if gate in {"h", "x", "y", "z", "s", "t", "sdg", "tdg"}:
            if not args:
                raise CodeParseError(f"{gate} requires a qubit index")
            q = int(_literal(args[0]) or 0)
            operations.append(GateOperation(gate=gate, qubits=[q]))
            num_qubits = max(num_qubits, q + 1)
        elif gate in {"rx", "ry", "rz"}:
            if len(args) < 2:
                raise CodeParseError(f"{gate} requires (theta, qubit)")
            theta = float(_literal(args[0]) or 0.0)
            q = int(_literal(args[1]) or 0)
            operations.append(GateOperation(gate=gate, qubits=[q], params=[theta]))
            num_qubits = max(num_qubits, q + 1)
        elif gate in {"cx", "cz"}:
            if len(args) < 2:
                raise CodeParseError(f"{gate} requires control and target")
            c = int(_literal(args[0]) or 0)
            t = int(_literal(args[1]) or 0)
            operations.append(GateOperation(gate=gate, qubits=[c, t]))
            num_qubits = max(num_qubits, c + 1, t + 1)
        elif gate == "measure":
            q = int(_literal(args[0]) or 0) if args else 0
            operations.append(GateOperation(gate="measure", qubits=[q]))
            num_qubits = max(num_qubits, q + 1)
        elif gate == "barrier":
            qubits = []
            for arg in args:
                val = _literal(arg)
                if isinstance(val, list):
                    qubits.extend(int(v) for v in val if isinstance(v, (int, float)))
                elif isinstance(val, (int, float)):
                    qubits.append(int(val))
            if not qubits:
                qubits = list(range(max(num_qubits, 1)))
            operations.append(GateOperation(gate="barrier", qubits=qubits or [0]))

    if num_qubits < 1:
        # Fallback: scan qc.h(n) style with regex if AST missed assignment
        match = re.search(r"QuantumCircuit\s*\(\s*(\d+)", cleaned)
        num_qubits = int(match.group(1)) if match else max((max(op.qubits) + 1 for op in operations), default=1)

    if not operations and not re.search(r"QuantumCircuit", cleaned):
        raise CodeParseError("No QuantumCircuit found. Example: qc = QuantumCircuit(2); qc.h(0); qc.cx(0, 1)")

    return CircuitDefinition(
        num_qubits=num_qubits or 1,
        num_classical=num_classical or num_qubits or 1,
        operations=operations,
    )
