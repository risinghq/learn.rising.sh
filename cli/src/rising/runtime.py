"""Each Python course runs in its own environment, built from the `[runtime]` table of its course.toml.

rising itself imports none of a course's packages. It builds the course's environment with uv in
the user's cache and runs the learner's code and the grader there. A course's packages live in
its environment, so a Numba course never installs Qiskit. The folder's name carries a hash of
what went into it, so a changed runtime builds a new environment and the old one is removed.
"""

import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import platformdirs

from rising import install
from rising.course import Course
from rising.errors import CliError

# What grades the exercises, installed into every environment beside the course's packages. The
# site serves the current build at one URL. An environment is keyed by this string, so it keeps
# the grader it was built with; `rising update` removes the environments to pick up a new one. The
# course tests point RISING_GRADER at the checkout's qgcheck folder, with a fresh cache each run.
GRADER = os.environ.get("RISING_GRADER", f"{install.SITE}/dl/qgcheck-0.0.0-py3-none-any.whl")


def python(course: Course) -> Path:
    """The course environment's interpreter, built first when it does not exist yet."""
    if course.runtime is None:
        raise CliError("no_runtime", f"{course.slug} no usa Python.")
    spec = {"python": course.runtime.python, "packages": course.runtime.packages, "grader": GRADER}
    digest = hashlib.sha256(json.dumps(spec, sort_keys=True).encode()).hexdigest()[:12]
    folder = platformdirs.user_cache_path("rising") / "runtimes" / f"{course.slug}-{digest}"
    if not (folder / ".ready").exists():
        print(course.text("preparing", course=course.slug), file=sys.stderr)
        build(folder, course.runtime.python, course.runtime.packages)
        prune(folder, course.slug)
    return interpreter(folder)


def interpreter(folder: Path) -> Path:
    return folder / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def build(folder: Path, version: str, packages: list[str]) -> None:
    """Build in a folder of its own, then move it into place, so two commands never share one."""
    uv = shutil.which("uv")
    if uv is None:
        raise CliError("no_uv", "Falta uv. Instálalo con el comando de learn.rising.sh.")
    staging = folder.with_name(f"{folder.name}.{os.getpid()}")
    shutil.rmtree(staging, ignore_errors=True)
    # A course environment has no lockfile: uv must resolve it even where UV_LOCKED is set.
    env = {key: value for key, value in os.environ.items() if key != "UV_LOCKED"}
    steps = [
        [uv, "venv", "--quiet", "--python", version, str(staging)],
        [
            uv, "pip", "install", "--quiet", "--python", str(interpreter(staging)),
            GRADER, *packages,
        ],
    ]  # fmt: skip
    for step in steps:
        if subprocess.run(step, env=env).returncode != 0:
            shutil.rmtree(staging, ignore_errors=True)
            raise CliError("runtime", "No se pudo preparar el entorno de Python del curso.")
    (staging / ".ready").touch()
    try:
        staging.rename(folder)
    except OSError:
        # Another command built the same environment first.
        shutil.rmtree(staging, ignore_errors=True)


def clear() -> None:
    """Remove every course environment; the next command that needs one builds it again."""
    shutil.rmtree(platformdirs.user_cache_path("rising") / "runtimes", ignore_errors=True)


def prune(current: Path, slug: str) -> None:
    """Remove the course's environments from runtimes it no longer has, but not one being built."""
    for old in current.parent.glob(f"{slug}-*"):
        if old != current and "." not in old.name and old.name.rpartition("-")[0] == slug:
            shutil.rmtree(old, ignore_errors=True)
