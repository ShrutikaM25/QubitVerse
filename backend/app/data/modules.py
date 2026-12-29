MODULES = [
    {
        "id": "fundamentals",
        "title": "Quantum Fundamentals",
        "description": "Qubits, superposition, measurement, and the Bloch sphere intuition.",
        "difficulty": "beginner",
        "lesson_count": 5,
        "lessons": [
            {
                "id": "what-is-a-qubit",
                "title": "What is a Qubit?",
                "summary": "Classical bits vs quantum bits, state notation, and measurement.",
                "content": """# What is a Qubit?

A **qubit** is the basic unit of quantum information. Unlike a classical bit that is either 0 or 1, a qubit can exist in a **superposition**:

$$|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle$$

where $|\\alpha|^2 + |\\beta|^2 = 1$.

When measured, the qubit collapses to $|0\\rangle$ with probability $|\\alpha|^2$ or $|1\\rangle$ with probability $|\\beta|^2$.

## Try it
Open the **Circuit Lab** and apply an **H gate** to qubit 0, then run the simulation. You'll see approximately equal counts for `0` and `1`.
""",
            },
            {
                "id": "superposition",
                "title": "Superposition",
                "summary": "How the Hadamard gate creates equal superposition.",
                "content": """# Superposition

The **Hadamard gate (H)** transforms basis states:

- $H|0\\rangle = \\frac{1}{\\sqrt{2}}(|0\\rangle + |1\\rangle)$
- $H|1\\rangle = \\frac{1}{\\sqrt{2}}(|0\\rangle - |1\\rangle)$

This is the most common way to create superposition in quantum circuits.

## Exercise
Build: `H` on qubit 0 → Measure. Run 1024 shots and compare the histogram.
""",
            },
            {
                "id": "measurement",
                "title": "Measurement",
                "summary": "Projective measurement and why outcomes are probabilistic.",
                "content": """# Measurement

Measurement **projects** a qubit onto $|0\\rangle$ or $|1\\rangle$. Before measurement, the state evolves unitarily (reversibly). Measurement is irreversible and destroys superposition.

In Qiskit, `qc.measure(qubit, classical_bit)` connects quantum results to classical registers for readout.
""",
            },
            {
                "id": "bloch-sphere",
                "title": "Bloch Sphere Intuition",
                "summary": "Visualizing single-qubit states on the Bloch sphere.",
                "content": """# Bloch Sphere

Any single-qubit state can be written as:

$$|\\psi\\rangle = \\cos\\frac{\\theta}{2}|0\\rangle + e^{i\\phi}\\sin\\frac{\\theta}{2}|1\\rangle$$

The angles $\\theta$ and $\\phi$ map to a point on the **Bloch sphere** — a useful visualization for gate operations as rotations.
""",
            },
            {
                "id": "quiz-fundamentals",
                "title": "Fundamentals Quiz",
                "summary": "Test your understanding of qubits and superposition.",
                "content": """# Quiz: Fundamentals

1. What gate creates equal superposition from $|0\\rangle$?
2. If a qubit is in $(|0\\rangle+|1\\rangle)/\\sqrt{2}$, what are the measurement probabilities?
3. Is measurement reversible?

*Answers: 1) Hadamard, 2) 50% each, 3) No*
""",
            },
        ],
    },
    {
        "id": "gates-and-circuits",
        "title": "Gates & Circuits",
        "description": "Pauli gates, rotations, CNOT, and building multi-qubit circuits.",
        "difficulty": "beginner",
        "lesson_count": 5,
        "lessons": [
            {
                "id": "pauli-gates",
                "title": "Pauli Gates (X, Y, Z)",
                "summary": "Bit flip, phase flip, and combined operations.",
                "content": """# Pauli Gates

- **X (NOT):** $|0\\rangle \\leftrightarrow |1\\rangle$ — bit flip
- **Z:** $|1\\rangle \\mapsto -|1\\rangle$ — phase flip
- **Y:** $iXZ$ — combined bit and phase flip

These are fundamental building blocks for all quantum circuits.
""",
            },
            {
                "id": "rotation-gates",
                "title": "Rotation Gates",
                "summary": "RX, RY, RZ — parameterized rotations on the Bloch sphere.",
                "content": """# Rotation Gates

- **RX(θ):** Rotation around X-axis by angle θ
- **RY(θ):** Rotation around Y-axis
- **RZ(θ):** Rotation around Z-axis (phase)

Use the parameter slider in the Circuit Lab to explore different angles.
""",
            },
            {
                "id": "cnot-gate",
                "title": "The CNOT Gate",
                "summary": "Controlled-NOT and two-qubit entanglement.",
                "content": """# CNOT Gate

CNOT has a **control** qubit and a **target** qubit. If control is $|1\\rangle$, the target is flipped.

Truth table on computational basis:
- $|00\\rangle \\mapsto |00\\rangle$
- $|01\\rangle \\mapsto |01\\rangle$
- $|10\\rangle \\mapsto |11\\rangle$
- $|11\\rangle \\mapsto |10\\rangle$
""",
            },
            {
                "id": "bell-state",
                "title": "Bell State",
                "summary": "Creating maximal entanglement with H + CNOT.",
                "content": """# Bell State

The circuit `H(q0); CNOT(q0, q1)` produces:

$$|\\Phi^+\\rangle = \\frac{1}{\\sqrt{2}}(|00\\rangle + |11\\rangle)$$

Run it in the lab — you should see **only** `00` and `11`, never `01` or `10`.

Load the **Bell State** template to get started instantly.
""",
            },
            {
                "id": "quiz-gates",
                "title": "Gates Quiz",
                "summary": "Test your gate and circuit knowledge.",
                "content": """# Quiz: Gates & Circuits

1. Which gate flips a qubit from |0⟩ to |1⟩?
2. What two gates create a Bell state?
3. What measurement outcomes appear for a Bell state?

*Answers: 1) X, 2) H + CNOT, 3) Only 00 and 11*
""",
            },
        ],
    },
]
