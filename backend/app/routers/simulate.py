from fastapi import APIRouter
from pydantic import BaseModel

from app.services.simulator import run_simulation
from app.services.judge import judge_result

router = APIRouter()


class SimRequest(BaseModel):
    problem_id: str
    code: str


@router.post("/run")
async def simulate(req: SimRequest):
    result = await run_simulation(req.problem_id, req.code)
    if result["status"] == "error":
        return result

    verdict = await judge_result(req.problem_id, result["vcd_data"])
    return {
        "status": "success",
        "verdict": verdict,
        "waveform": result["waveform"],
        "stdout": result["stdout"],
    }
