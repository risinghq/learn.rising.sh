"""Working on one exercise: creating its directory, showing its task, checking the work."""

import os
import re
import shutil
import subprocess
import sys
from importlib import resources
from pathlib import Path

from rising import grade
from rising.course import Course, short
from rising.errors import CliError
from rising.progress import mark_solved, next_unsolved, solved


def warn_old_git(course: Course) -> None:
    if not course.min_git:
        return
    try:
        out = subprocess.run(["git", "--version"], capture_output=True, text=True).stdout
    except OSError:
        out = ""
    found = re.search(r"(\d+)\.(\d+)", out)
    if not found:
        print(course.text("no_git", need=course.min_git), file=sys.stderr)
    elif (int(found[1]), int(found[2])) < tuple(map(int, course.min_git.split("."))):
        print(
            course.text("old_git", have=f"{found[1]}.{found[2]}", need=course.min_git),
            file=sys.stderr,
        )


def run_script(course: Course, name: str, script: str, cwd: Path, *args: str) -> int:
    if shutil.which("bash") is None:
        raise CliError("no_bash", "bash is required. On Windows, use WSL.")
    warn_old_git(course)
    sys.stdout.flush()
    return subprocess.run(
        ["bash", str(course.path(name) / script), *args], cwd=cwd, check=False
    ).returncode


def source_of(course: Course, name: str) -> str | None:
    """The web exercise a Python exercise takes its starter and checks from."""
    try:
        return (course.path(name) / "source").read_text(encoding="utf-8").strip()
    except FileNotFoundError:
        return None


def code_file(name: str) -> str:
    """The file a learner edits: "1.1-leapfrog" has "leapfrog.py"."""
    return f"{name.split('-', 1)[1]}.py"


def create(course: Course, name: str, target: Path) -> None:
    if target.exists():
        raise CliError("exists", course.text("exists", target=target, ref=course.ref(name)))
    if source := source_of(course, name):
        target.mkdir(parents=True)
        starter = resources.files("rising") / "checks" / source / "starter.py"
        (target / code_file(name)).write_text(starter.read_text(encoding="utf-8"), encoding="utf-8")
    elif run_script(course, name, "setup.sh", target.parent, str(target)) != 0:
        raise CliError("setup_failed", course.text("failed", name=name))


def start(course: Course, name: str, target: Path) -> None:
    """Create the exercise unless it exists, and print its task."""
    created = not target.exists()
    if created:
        create(course, name, target)
    show(course, name, "readme.md")
    where = os.path.relpath(target)
    print(course.text("ready" if created else "started", name=name, where=where))
    print(course.text("after"))


def show(course: Course, name: str, file: str) -> None:
    print((course.path(name) / file).read_text(encoding="utf-8"))


def check(course: Course, name: str, target: Path) -> int:
    if not target.is_dir():
        raise CliError("missing", course.text("missing", target=target, ref=course.ref(name)))
    if source := source_of(course, name):
        try:
            code = (target / code_file(name)).read_text(encoding="utf-8")
        except FileNotFoundError:
            raise CliError("no_file", f"No se encontró {code_file(name)}.") from None
        result = grade.run(source, code)
        grade.show(result)
        status = 0 if result["passed"] else 1
    else:
        status = run_script(course, name, "check.sh", target)
    if status == 0:
        mark_solved(course, name)
        if next_unsolved(course):
            print(course.text("next"))
    return status


def reset(course: Course, name: str, target: Path) -> None:
    inside = Path.cwd() == target or target in Path.cwd().parents
    if target.is_dir():
        shutil.rmtree(target)
    create(course, name, target)
    print(course.text("again", name=name, target=target))
    if inside:
        print(course.text("moved", target=target))


def listing(course: Course) -> None:
    done = solved(course)
    for module, names in course.modules:
        print(module)
        for name in names:
            mark = "✓" if name in done else " "
            print(f"  {mark} {short(name):<4} {course.title_of(name)}")
    print("\n" + course.text("count", done=len(done), total=len(course.names)))
