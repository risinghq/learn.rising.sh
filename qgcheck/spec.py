"""Read an exercise folder and the cases of its check.py.

An exercise folder holds starter.py (what the learner sees), solution.py (the reference) and
check.py (the cases). The learner sees starter.py and the names of the visible cases only.
"""

import importlib.util
from collections.abc import Callable
from pathlib import Path
from types import ModuleType
from typing import Any

FILES = ("starter.py", "solution.py", "check.py")


def missing_files(folder: Path) -> list[str]:
    return [f for f in FILES if not (folder / f).is_file()]


def load_module(check_path: Path) -> ModuleType:
    """Import check.py, which must not read `learner` or run learner code when imported."""
    spec = importlib.util.spec_from_file_location("check", check_path)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def cases_of(module: ModuleType) -> list[tuple[Callable[..., Any], str | None]]:
    """[(function, visible name or None)] of each test_* in a check module, in definition order."""
    return [
        (fn, getattr(fn, "qg_visible", None))
        for name, fn in vars(module).items()
        if name.startswith("test_") and callable(fn)
    ]


def load_cases(check_path: Path) -> list[tuple[Callable[..., Any], str | None]]:
    """The cases of the check.py at `check_path`."""
    return cases_of(load_module(check_path))


def public(folder: Path) -> dict[str, Any]:
    """Return the starter code and the names of the visible cases."""
    return dict(
        starter=(folder / "starter.py").read_text(encoding="utf-8").rstrip("\n"),
        cases=[name for _, name in load_cases(folder / "check.py") if name],
    )
