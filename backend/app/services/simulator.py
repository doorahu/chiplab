import asyncio
import tempfile
import os
from pathlib import Path

PROBLEMS_DIR = Path(__file__).parent.parent.parent.parent / "problems"


async def run_simulation(problem_id: str, user_code: str) -> dict:
    """Run Verilog simulation using Icarus Verilog."""
    import yaml

    # Load problem to get testbench
    problem = _load_problem(problem_id)
    if not problem:
        return {"status": "error", "message": "Problem not found"}

    testbench = problem["testbench"]

    with tempfile.TemporaryDirectory() as tmpdir:
        # Write user code
        design_file = os.path.join(tmpdir, "design.v")
        with open(design_file, "w") as f:
            f.write(user_code)

        # Write testbench
        tb_file = os.path.join(tmpdir, "tb.v")
        with open(tb_file, "w") as f:
            f.write(testbench)

        # Compile
        out_file = os.path.join(tmpdir, "sim.out")
        proc = await asyncio.create_subprocess_exec(
            "iverilog", "-o", out_file, design_file, tb_file,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=10)

        if proc.returncode != 0:
            return {
                "status": "error",
                "message": stderr.decode("utf-8", errors="replace"),
            }

        # Run simulation
        proc = await asyncio.create_subprocess_exec(
            "vvp", out_file,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            cwd=tmpdir,
        )
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=5)

        # Read VCD
        vcd_file = os.path.join(tmpdir, "wave.vcd")
        vcd_data = ""
        if os.path.exists(vcd_file):
            with open(vcd_file, "r") as f:
                vcd_data = f.read()

        from app.services.vcd_parser import vcd_to_json
        waveform = vcd_to_json(vcd_data) if vcd_data else {"signals": [], "endtime": 0}

        return {
            "status": "success",
            "stdout": stdout.decode("utf-8", errors="replace"),
            "vcd_data": vcd_data,
            "waveform": waveform,
        }


def _load_problem(problem_id: str):
    """Load a problem by ID from YAML files."""
    import yaml

    for category_dir in PROBLEMS_DIR.iterdir():
        if not category_dir.is_dir():
            continue
        for problem_file in category_dir.glob("*.yaml"):
            with open(problem_file, "r", encoding="utf-8") as f:
                problem = yaml.safe_load(f)
                if str(problem.get("id")) == str(problem_id):
                    return problem
    return None
