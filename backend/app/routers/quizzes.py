from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.data.quizzes import get_quiz, public_quiz
from app.db import get_db
from app.models.orm import LessonProgress, QuizAttempt, User
from app.models.schemas import QuizGradeRequest
from app.services.qiskit_simulator import run_simulation

router = APIRouter(tags=["quizzes"])


def _normalize_bitstring(key: str, num_qubits: int) -> str:
    bits = key.replace(" ", "")[-num_qubits:]
    return bits.zfill(num_qubits)


def _grade_circuit(question: dict, circuit) -> tuple[bool, str]:
    expected = question["expected"]
    counts, probabilities, _, _ = run_simulation(circuit, shots=2048)
    num_qubits = expected.get("num_qubits", circuit.num_qubits)
    probs = {_normalize_bitstring(k, num_qubits): p for k, p in probabilities.items()}

    if "target_probs" in expected:
        tol = expected.get("tolerance", 0.2)
        for bit, target in expected["target_probs"].items():
            actual = probs.get(bit, 0.0)
            if abs(actual - target) > tol:
                return False, f"P(|{bit}⟩) was {actual:.2f}, expected ~{target:.2f}"
        return True, "Measurement distribution matches superposition."

    allowed = expected.get("allowed")
    forbidden = expected.get("forbidden", [])
    min_each = expected.get("min_each", 0.3)

    if any(probs.get(b, 0) > 0.08 for b in forbidden):
        return False, f"Saw forbidden outcomes: { {k: round(v, 2) for k, v in probs.items()} }"

    if allowed:
        for bit in allowed:
            if probs.get(bit, 0) < min_each:
                return False, f"P(|{bit}⟩) too low ({probs.get(bit, 0):.2f})"
        extra = [k for k in probs if k not in allowed and probs[k] > 0.08]
        if extra:
            return False, f"Unexpected outcomes: {extra}"
        return True, "Bell-like correlations look correct."

    return True, "Circuit accepted."


@router.get("/quizzes/{quiz_id}")
def read_quiz(quiz_id: str):
    quiz = get_quiz(quiz_id)
    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return public_quiz(quiz)


@router.post("/quizzes/{quiz_id}/grade")
def grade_quiz(
    quiz_id: str,
    body: QuizGradeRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    quiz = get_quiz(quiz_id)
    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")

    results = []
    correct = 0
    for question in quiz["questions"]:
        qid = question["id"]
        if question["type"] == "mcq":
            given = body.answers.get(qid)
            is_correct = given == question["answer"]
            results.append(
                {
                    "id": qid,
                    "type": "mcq",
                    "correct": is_correct,
                    "correct_index": question["answer"],
                    "explanation": None,
                }
            )
            if is_correct:
                correct += 1
        else:
            circuit = body.circuits.get(qid)
            if circuit is None:
                results.append({"id": qid, "type": "circuit", "correct": False, "message": "No circuit submitted"})
                continue
            try:
                ok, message = _grade_circuit(question, circuit)
            except Exception as exc:
                ok, message = False, str(exc)
            results.append({"id": qid, "type": "circuit", "correct": ok, "message": message})
            if ok:
                correct += 1

    total = len(quiz["questions"])
    score = correct / total if total else 0
    passed = score >= quiz["pass_score"]

    attempt = QuizAttempt(
        user_id=user.id,
        quiz_id=quiz_id,
        score=round(score, 3),
        total=total,
        passed=passed,
    )
    db.add(attempt)

    if passed:
        existing = db.scalar(
            select(LessonProgress).where(
                LessonProgress.user_id == user.id,
                LessonProgress.module_id == quiz["module_id"],
                LessonProgress.lesson_id == quiz_id,
            )
        )
        if existing is None:
            db.add(
                LessonProgress(
                    user_id=user.id,
                    module_id=quiz["module_id"],
                    lesson_id=quiz_id,
                    completed=True,
                )
            )
        else:
            existing.completed = True

    db.commit()
    return {
        "quiz_id": quiz_id,
        "score": round(score, 3),
        "correct": correct,
        "total": total,
        "passed": passed,
        "results": results,
    }
