from pathlib import Path
import yaml

from app.services.vcd_parser import parse_vcd

PROBLEMS_DIR = Path(__file__).parent.parent.parent.parent / "problems"


async def judge_result(problem_id: str, vcd_data: str) -> dict:
    """Judge simulation result against expected output."""
    problem = _load_problem(problem_id)
    if not problem:
        return {"passed": False, "message": "Problem not found"}

    expected = problem.get("expected_output", [])
    if not expected:
        return {"passed": True, "message": "No expected output defined, simulation ran OK"}

    if not vcd_data:
        return {"passed": False, "message": "仿真未生成波形文件（VCD），请检查 testbench 是否包含 $dumpfile/$dumpvars"}

    waveforms = parse_vcd(vcd_data)

    failures = []
    for check in expected:
        time = check.get("time", 0)
        for signal_name, expected_val in check.items():
            if signal_name == "time":
                continue

            # Find matching signal in VCD (try different name patterns)
            actual_val = _get_signal_value_at_time(waveforms, signal_name, time)

            if actual_val is None:
                failures.append(
                    f"时刻 {time}: 信号 '{signal_name}' 未找到波形数据"
                )
            elif str(actual_val) != str(expected_val):
                failures.append(
                    f"时刻 {time}: 信号 '{signal_name}' 期望值={expected_val}, 实际值={actual_val}"
                )

    if failures:
        msg = "判题失败，以下检查点不通过：\n" + "\n".join(failures)
        return {"passed": False, "message": msg}

    return {"passed": True, "message": "所有测试点通过"}


def _get_signal_value_at_time(waveforms: dict, signal_name: str, time: int):
    """Get the value of a signal at a specific time from VCD waveforms."""
    # Try to find the signal - prefer deeper hierarchy (uut level) over tb level
    matched_key = None
    candidates = []
    for key in waveforms:
        if key == signal_name or key.endswith("." + signal_name):
            candidates.append(key)

    if not candidates:
        return None

    # Prefer the deepest match (e.g., tb.uut.y over tb.y)
    matched_key = max(candidates, key=lambda k: k.count('.'))

    changes = waveforms[matched_key]
    if not changes:
        return None

    # Find value at the given time (last change at or before time)
    value = None
    for t, v in changes:
        if t <= time:
            value = v
        else:
            break

    return value


def _load_problem(problem_id: str):
    for category_dir in PROBLEMS_DIR.iterdir():
        if not category_dir.is_dir():
            continue
        for problem_file in category_dir.glob("*.yaml"):
            with open(problem_file, "r", encoding="utf-8") as f:
                problem = yaml.safe_load(f)
                if str(problem.get("id")) == str(problem_id):
                    return problem
    return None
