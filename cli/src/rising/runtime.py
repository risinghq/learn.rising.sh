"""Each Python course runs in its own environment, built from the lock in its `runtime/` folder.

rising itself imports none of a course's packages. It builds the course's environment with uv in
the user's cache and runs the learner's code and the grader there. A course's packages live in
its environment, so a Numba course never installs Qiskit. The folder's name carries a hash of
what went into it, so a changed lock builds a new environment and the old one is removed.
"""

import hashlib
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
    project = course.runtime
    if project is None:
        raise CliError("no_runtime", f"{course.slug} no usa Python.")
    folder = (
        platformdirs.user_cache_path("rising") / "runtimes" / f"{course.slug}-{digest(project)}"
    )
    if not (folder / ".ready").exists():
        print(course.text("preparing", course=course.slug), file=sys.stderr)
        build(folder, project)
        prune(folder, course.slug)
    return interpreter(folder)


def digest(project: Path) -> str:
    """What the environment is built from: the project, its lock and the grader."""
    hashed = hashlib.sha256(GRADER.encode())
    for name in ("pyproject.toml", "uv.lock"):
        hashed.update((project / name).read_bytes())
    return hashed.hexdigest()[:12]


def interpreter(folder: Path) -> Path:
    return folder / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def build(folder: Path, project: Path) -> None:
    """Build in a folder of its own, then move it into place, so two commands never share one."""
    uv = shutil.which("uv")
    if uv is None:
        raise CliError("no_uv", "Falta uv. Instálalo con el comando de learn.rising.sh.")
    staging = folder.with_name(f"{folder.name}.{os.getpid()}")
    shutil.rmtree(staging, ignore_errors=True)
    # --frozen installs the lock as it is; UV_LOCKED would clash with it.
    env = {key: value for key, value in os.environ.items() if key != "UV_LOCKED"}
    env["UV_PROJECT_ENVIRONMENT"] = str(staging)
    steps = [
        [uv, "sync", "--quiet", "--frozen", "--no-install-project", "--project", str(project)],
        [uv, "pip", "install", "--quiet", "--python", str(interpreter(staging)), GRADER],
    ]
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
