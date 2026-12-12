"""Check the learner's work and show the result, the same way for every kind of exercise.

A check gives one result: `passed`, the `tests` it ran (each with `name`, `passed`, `message`),
what the work printed (`stdout`) and an `error` that stopped it. docs/exercises.md defines it.
A Python exercise gets it from qgcheck, as JSON; a shell exercise from the lines of its check.sh.
"""

import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

from rising import runtime
from rising.course import Course
from rising.errors import CliError

TIMEOUT = 30
# qgcheck enforces TIMEOUT on the learner's code; this bounds the grader around it.
GRACE = 60
# What lib.sh's pass and fail print.
ITEM = re.compile(r"^  (ok|todo)  +(.*)$")
VERDICT = re.compile(r"^(Solved\.|\d+ items? left\.)$")

type Result = dict[str, Any]


def python(course: Course, folder: Path, code: Path) -> Result:
    """`python -m qgcheck FOLDER CODE` prints the result as one JSON object."""
    command = [runtime.python(course), "-m", "qgcheck", folder, code, "--timeout", str(TIMEOUT)]
    try:
        done = subprocess.run(command, capture_output=True, text=True, timeout=TIMEOUT + GRACE)
    except subprocess.TimeoutExpired:
        raise CliError("grader", "El corrector no terminó a tiempo.") from None
    try:
        result: Result = json.loads(done.stdout)
    except json.JSONDecodeError:
        raise CliError("grader", f"El corrector falló:\n{done.stderr.strip()}") from None
    return result


def shell(script: Path, target: Path) -> Result:
    """check.sh runs inside the learner's directory and exits 0 when the exercise is solved."""
    sys.stdout.flush()
    done = subprocess.run(["bash", str(script)], cwd=target, stdout=subprocess.PIPE, text=True)
    tests, printed = [], []
    for line in done.stdout.splitlines():
        if item := ITEM.match(line):
            tests.append({"name": item[2], "passed": item[1] == "ok", "message": ""})
        elif not VERDICT.match(line):
            printed.append(line + "\n")
    return {
        "passed": done.returncode == 0,
        "tests": tests,
        "stdout": "".join(printed),
        "error": None,
    }


def show(course: Course, result: Result) -> None:
    """Print what the work printed, then each check and its error."""
    if result["stdout"]:
        print(result["stdout"].rstrip("\n"))
        print()
    for test in result["tests"]:
        print(f"{'✓' if test['passed'] else '✗'} {test['name']}")
        if not test["passed"] and test["message"]:
            print(f"    {test['message']}")
    if result["error"]:
        print(f"✗ {result['error']}")
    print(course.text("passed" if result["passed"] else "failing"))
