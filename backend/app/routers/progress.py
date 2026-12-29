from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.data.modules import MODULES
from app.db import get_db
from app.models.orm import LessonProgress, QuizAttempt, User
from app.models.schemas import ProgressUpdate

router = APIRouter(tags=["progress"])


@router.post("/progress/lessons")
def upsert_progress(
    body: ProgressUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.scalar(
        select(LessonProgress).where(
            LessonProgress.user_id == user.id,
            LessonProgress.module_id == body.module_id,
            LessonProgress.lesson_id == body.lesson_id,
        )
    )
    if row is None:
        row = LessonProgress(
            user_id=user.id,
            module_id=body.module_id,
            lesson_id=body.lesson_id,
            completed=body.completed,
        )
        db.add(row)
    else:
        row.completed = body.completed or row.completed
        row.last_accessed = datetime.utcnow()
    db.commit()
    return {"ok": True, "completed": row.completed}


@router.get("/progress")
def progress_summary(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(LessonProgress).where(LessonProgress.user_id == user.id)).all()
    quizzes = db.scalars(
        select(QuizAttempt).where(QuizAttempt.user_id == user.id).order_by(QuizAttempt.submitted_at.desc())
    ).all()

    by_module: dict[str, dict] = {}
    for module in MODULES:
        completed_ids = {
            r.lesson_id
            for r in rows
            if r.module_id == module["id"] and r.completed
        }
        total = len(module["lessons"])
        done = len(completed_ids)
        by_module[module["id"]] = {
            "id": module["id"],
            "title": module["title"],
            "completed": done,
            "total": total,
            "pct": round(100 * done / total) if total else 0,
            "lesson_ids": sorted(completed_ids),
        }

    latest_quizzes = {}
    for attempt in quizzes:
        if attempt.quiz_id not in latest_quizzes:
            latest_quizzes[attempt.quiz_id] = {
                "quiz_id": attempt.quiz_id,
                "score": attempt.score,
                "total": attempt.total,
                "passed": attempt.passed,
                "submitted_at": attempt.submitted_at.isoformat(),
            }

    return {
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "simulation_count": user.simulation_count,
        },
        "lessons_completed": sum(1 for r in rows if r.completed),
        "modules": list(by_module.values()),
        "quizzes": list(latest_quizzes.values()),
    }
