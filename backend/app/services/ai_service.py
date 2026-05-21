import os
from anthropic import AsyncAnthropic

_client = None


def get_client():
    global _client
    if _client is None:
        _client = AsyncAnthropic(api_key=os.getenv("ANTHROPIC_API_KEY", ""))
    return _client

SYSTEM_PROMPT = """You are ChipLab AI, a teaching assistant for digital IC design.
Your role is to help students learn Verilog and digital design concepts.

Guidelines:
- Explain concepts clearly for beginners
- When reviewing code, point out issues and suggest improvements
- Never give complete answers directly; guide students to find the solution
- Use Chinese to communicate with students
- Focus on synthesizable Verilog best practices
"""


async def review_code(code: str, problem_id: str, error_message: str = "", stdout: str = "") -> str:
    """Review user's Verilog code and provide feedback."""
    if error_message:
        prompt = (
            f"学生在做题目 {problem_id} 时，代码编译/仿真失败了。\n\n"
            f"代码：\n```verilog\n{code}\n```\n\n"
            f"错误信息：\n```\n{error_message}\n```\n\n"
            f"请用中文解释错误原因，并给出修改建议。不要直接给出完整答案。"
        )
    elif stdout:
        prompt = (
            f"学生在做题目 {problem_id} 时，仿真运行了但结果不正确。\n\n"
            f"代码：\n```verilog\n{code}\n```\n\n"
            f"仿真输出：\n```\n{stdout}\n```\n\n"
            f"请用中文分析代码可能存在的逻辑错误，给出调试方向。不要直接给出完整答案。"
        )
    else:
        prompt = (
            f"请 review 这段题目 {problem_id} 的 Verilog 代码：\n\n"
            f"```verilog\n{code}\n```\n\n"
            f"请用中文指出代码问题并给出改进建议。"
        )

    message = await get_client().messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    )
    return message.content[0].text


async def ask_question(question: str, context: str = "") -> str:
    """Answer a student's question about IC design."""
    user_msg = question
    if context:
        user_msg = f"Context: {context}\n\nQuestion: {question}"

    message = await get_client().messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_msg}],
    )
    return message.content[0].text
