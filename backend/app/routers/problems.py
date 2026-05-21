from fastapi import APIRouter
from pathlib import Path
import yaml

router = APIRouter()

PROBLEMS_DIR = Path(__file__).parent.parent.parent.parent / "problems"


def load_problems():
    problems = []
    for category_dir in sorted(PROBLEMS_DIR.iterdir()):
        if not category_dir.is_dir():
            continue
        for problem_file in sorted(category_dir.glob("*.yaml")):
            with open(problem_file, "r", encoding="utf-8") as f:
                problem = yaml.safe_load(f)
                problem["category_dir"] = category_dir.name
                problems.append(problem)
    return problems


@router.get("/")
async def list_problems():
    problems = load_problems()
    return [
        {
            "id": p["id"],
            "title": p["title"],
            "difficulty": p["difficulty"],
            "category": p["category"],
            "tags": p.get("tags", []),
        }
        for p in problems
    ]


@router.get("/{problem_id}")
async def get_problem(problem_id: str):
    problems = load_problems()
    for p in problems:
        if str(p["id"]) == problem_id:
            return p
    return {"error": "Problem not found"}
