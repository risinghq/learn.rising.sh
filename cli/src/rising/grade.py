"""Grade the learner's file with qgcheck and the exercise's own `check.py`."""

from importlib.util import find_spec
from pathlib import Path
from typing import Any

from qgcheck import grade

from rising.errors import CliError

TIMEOUT = 30


def run(folder: Path, requires: list[str], code: str) -> dict[str, Any]:
    if missing := [module for module in requires if find_spec(module) is None]:
        raise CliError(
            "no_libraries",
            f"Este curso necesita {', '.join(missing)}. Instala rising con su extra `web`.",
        )
    return grade(folder, code, mode="check", timeout=TIMEOUT)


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
