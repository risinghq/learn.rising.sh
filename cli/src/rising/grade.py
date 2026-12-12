"""Grade the learner's file with qgcheck and the exercise's own `check.py`, in the course's runtime.

`python -m qgcheck FOLDER CODE` is the check contract: it prints the result as one JSON object.
"""

import json
import subprocess
from pathlib import Path
from typing import Any

from rising import runtime
from rising.course import Course
from rising.errors import CliError

TIMEOUT = 30
# qgcheck enforces TIMEOUT on the learner's code; this bounds the grader around it.
GRACE = 60


def run(course: Course, folder: Path, code: Path) -> dict[str, Any]:
    command = [runtime.python(course), "-m", "qgcheck", folder, code, "--timeout", str(TIMEOUT)]
    try:
        done = subprocess.run(command, capture_output=True, text=True, timeout=TIMEOUT + GRACE)
    except subprocess.TimeoutExpired:
        raise CliError("grader", "El corrector no terminó a tiempo.") from None
    try:
        result: dict[str, Any] = json.loads(done.stdout)
    except json.JSONDecodeError:
        raise CliError("grader", f"El corrector falló:\n{done.stderr.strip()}") from None
    return result


def show(result: dict[str, Any]) -> None:
    """Print each check, then what the code printed and its error."""
    if result["stdout"]:
        print(result["stdout"].rstrip("\n"))
        print()
    for test in result["tests"]:
        print(f"{'✓' if test['passed'] else '✗'} {test['name']}")
        if not test["passed"] and test["message"]:
            print(f"    {test['message']}")
    if result["error"]:
        print(f"✗ {result['error']}")
    print("Pasó todos los casos." if result["passed"] else "Todavía no pasa todos los casos.")
