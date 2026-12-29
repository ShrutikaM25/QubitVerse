from fastapi import APIRouter, HTTPException

from app.data.modules import MODULES

router = APIRouter(tags=["modules"])


@router.get("/modules")
def list_modules():
    return [
        {
            "id": m["id"],
            "title": m["title"],
            "description": m["description"],
            "difficulty": m["difficulty"],
            "lesson_count": m["lesson_count"],
        }
        for m in MODULES
    ]


@router.get("/modules/{module_id}")
def get_module(module_id: str):
    for module in MODULES:
        if module["id"] == module_id:
            return {
                "id": module["id"],
                "title": module["title"],
                "description": module["description"],
                "difficulty": module["difficulty"],
                "lessons": [
                    {"id": l["id"], "title": l["title"], "summary": l["summary"]}
                    for l in module["lessons"]
                ],
            }
    raise HTTPException(status_code=404, detail="Module not found")


@router.get("/modules/{module_id}/lessons/{lesson_id}")
def get_lesson(module_id: str, lesson_id: str):
    for module in MODULES:
        if module["id"] == module_id:
            for lesson in module["lessons"]:
                if lesson["id"] == lesson_id:
                    return lesson
    raise HTTPException(status_code=404, detail="Lesson not found")
