QUIZZES = [
    {
        "id": "quiz-fundamentals",
        "module_id": "fundamentals",
        "title": "Fundamentals Quiz",
        "pass_score": 0.7,
        "questions": [
            {
                "id": "q1",
                "type": "mcq",
                "prompt": "Which gate creates equal superposition from |0⟩?",
                "options": ["X (NOT)", "Hadamard (H)", "CNOT", "Z"],
                "answer": 1,
            },
            {
                "id": "q2",
                "type": "mcq",
                "prompt": "A qubit in (|0⟩+|1⟩)/√2 is measured. What are the outcome probabilities?",
                "options": ["100% |0⟩", "50% |0⟩ and 50% |1⟩", "100% |1⟩", "25% |0⟩ and 75% |1⟩"],
                "answer": 1,
            },
            {
                "id": "q3",
                "type": "mcq",
                "prompt": "Is projective measurement reversible?",
                "options": ["Yes, always", "Only for |+⟩", "No", "Only on simulators"],
                "answer": 2,
            },
            {
                "id": "q4",
                "type": "circuit",
                "prompt": "Build a 1-qubit circuit that creates superposition from |0⟩ (Hadamard on qubit 0). Run-equivalent: roughly 50/50 measurement outcomes.",
                "expected": {
                    "num_qubits": 1,
                    "min_outcomes": 2,
                    "forbidden_dominant": False,
                    "tolerance": 0.2,
                    "target_probs": {"0": 0.5, "1": 0.5},
                },
            },
        ],
    },
    {
        "id": "quiz-gates",
        "module_id": "gates-and-circuits",
        "title": "Gates & Circuits Quiz",
        "pass_score": 0.7,
        "questions": [
            {
                "id": "q1",
                "type": "mcq",
                "prompt": "Which gate flips |0⟩ to |1⟩?",
                "options": ["H", "Z", "X", "S"],
                "answer": 2,
            },
            {
                "id": "q2",
                "type": "mcq",
                "prompt": "Which pair of gates creates a Bell state |Φ⁺⟩?",
                "options": ["X then Z", "H then CNOT", "H then H", "CNOT then X"],
                "answer": 1,
            },
            {
                "id": "q3",
                "type": "mcq",
                "prompt": "A Bell state measurement should show which bitstrings (ideally)?",
                "options": ["Only 01 and 10", "All four equally", "Only 00 and 11", "Only 00"],
                "answer": 2,
            },
            {
                "id": "q4",
                "type": "circuit",
                "prompt": "Build a 2-qubit Bell state: H on qubit 0, then CNOT(0, 1). You should see only 00 and 11.",
                "expected": {
                    "num_qubits": 2,
                    "allowed": ["00", "11"],
                    "forbidden": ["01", "10"],
                    "min_each": 0.35,
                },
            },
        ],
    },
]


def get_quiz(quiz_id: str) -> dict | None:
    for quiz in QUIZZES:
        if quiz["id"] == quiz_id:
            return quiz
    return None


def public_quiz(quiz: dict) -> dict:
    return {
        "id": quiz["id"],
        "module_id": quiz["module_id"],
        "title": quiz["title"],
        "pass_score": quiz["pass_score"],
        "questions": [
            {
                "id": q["id"],
                "type": q["type"],
                "prompt": q["prompt"],
                "options": q.get("options"),
                "expected_hint": q["prompt"] if q["type"] == "circuit" else None,
            }
            for q in quiz["questions"]
        ],
    }
