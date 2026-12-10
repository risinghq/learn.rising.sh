"""Local courses: exercises that live in a directory on the learner's machine.

A course is a folder with `course.toml` and `exercises/`. An exercise folder holds `readme.md`,
`hints.md` and one of two kinds of work. A shell exercise has `setup.sh TARGET`, which creates
the learner's directory, and `check.sh`, which runs inside it and exits 0 when the exercise is
solved. A Python exercise has `source`, the `lesson/exercise` whose starter and checks it uses.
A learner's directory is named after its exercise, which is how a command knows what it holds.
"""

import os
import re
import shutil
import subprocess
import sys
import time
import tomllib
from collections.abc import Iterator
from dataclasses import dataclass
from functools import cache
from importlib import resources
from pathlib import Path

import platformdirs

from rising import grade
from rising.client import ApiError

# The wheel installs courses as plain files, so bash can run their scripts from this path.
COURSES = Path(str(resources.files("rising") / "courses"))
POLL = 0.5

TEXT = {
    "en": {
        "unknown": "There is no exercise {ref}. Run: rising list {course}",
        "outside": "You are not inside an exercise. Go into its directory or name it.",
        "exists": "{target} already exists. Run `rising reset {ref}` to start over.",
        "missing": "{target} does not exist. First run: rising pull {ref}",
        "failed": "Could not create {name}.",
        "ready": "Ready. Go into {name} and work there:\n  cd {where}",
        "started": "You already started {name}. Go in and continue:\n  cd {where}",
        "after": "Read the task again with `rising show` and check your work with `rising test`.",
        "next": "Run `rising next` for the next one.",
        "done": "You solved every exercise.",
        "count": "{done} of {total} solved.",
        "again": "{name} created again in {target}",
        "moved": "Your shell is still in the deleted directory. Go in again:\n  cd {target}",
        "watching": "Watching {name}. Save a file or run a command to check again. Ctrl+C stops.",
        "no_git": "git is not installed. The course needs {need} or later.",
        "old_git": "Your git is {have}. The course needs {need} or later.",
    },
    "es": {
        "unknown": "No existe el ejercicio {ref}. Ejecuta: rising list {course}",
        "outside": "No estás dentro de un ejercicio. Entra a su carpeta o nómbralo.",
        "exists": "{target} ya existe. Ejecuta `rising reset {ref}` para empezar de nuevo.",
        "missing": "{target} no existe. Primero ejecuta: rising pull {ref}",
        "failed": "No se pudo crear {name}.",
        "ready": "Listo. Entra a {name} y trabaja ahí:\n  cd {where}",
        "started": "Ya empezaste {name}. Entra y continúa:\n  cd {where}",
        "after": "Vuelve a leer el enunciado con `rising show` y comprueba con `rising test`.",
        "next": "Ejecuta `rising next` para el siguiente.",
        "done": "Resolviste todos los ejercicios.",
        "count": "{done} de {total} resueltos.",
        "again": "{name} se creó de nuevo en {target}",
        "moved": "Tu terminal sigue en la carpeta borrada. Entra de nuevo:\n  cd {target}",
        "watching": "Vigilando {name}. Guarda un archivo o ejecuta un comando. Ctrl+C termina.",
        "no_git": "git no está instalado. El curso necesita {need} o posterior.",
        "old_git": "Tu git es {have}. El curso necesita {need} o posterior.",
    },
}


@dataclass(frozen=True)
class Course:
    slug: str
    title: str
    lang: str
    min_git: str | None
    modules: list[tuple[str, list[str]]]

    @property
    def names(self) -> list[str]:
        return [name for _, names in self.modules for name in names]

    def text(self, key: str, **values: object) -> str:
        return TEXT[self.lang][key].format(**values)

    def path(self, name: str) -> Path:
        return COURSES / self.slug / "exercises" / name

    def ref(self, name: str) -> str:
        return f"{self.slug}/{short(name)}"

    def title_of(self, name: str) -> str:
        first = (self.path(name) / "readme.md").read_text(encoding="utf-8").splitlines()[0]
        return first.lstrip("# ").strip()

    def resolve(self, wanted: str) -> str:
        """Accepts "1.3", "3", "03" or the full name."""
        padded = wanted.zfill(2) if wanted.isdigit() else wanted
        for name in self.names:
            if padded in (name, short(name)):
                return name
        raise ApiError(
            0,
            "unknown_exercise",
            self.text("unknown", ref=f"{self.slug}/{wanted}", course=self.slug),
        )


def short(name: str) -> str:
    """The id a learner types: "1.3" or "03"."""
    return name.split("-", 1)[0]


@cache
def courses() -> dict[str, Course]:
    found = {}
    for manifest in sorted(COURSES.glob("*/course.toml")):
        data = tomllib.loads(manifest.read_text(encoding="utf-8"))
        found[manifest.parent.name] = Course(
            slug=manifest.parent.name,
            title=data["title"],
            lang=data["lang"],
            min_git=data.get("min_git"),
            modules=[(module["title"], module["exercises"]) for module in data["modules"]],
        )
    return found


def here() -> tuple[Course, str, Path] | None:
    """The nearest directory, from this one up, that is named after an exercise."""
    cwd = Path.cwd()
    for place in (cwd, *cwd.parents):
        for course in courses().values():
            if place.name in course.names:
                return course, place.name, place
    return None


def locate(ref: str | None) -> tuple[Course, str, Path]:
    """The exercise `ref` ("git/1.1") or the one around the current directory, and where it is."""
    if ref is None:
        if found := here():
            return found
        # A course in the learner's language is not known yet: speak the site's.
        raise ApiError(0, "no_exercise", TEXT["es"]["outside"])
    slug, _, wanted = ref.partition("/")
    if slug not in courses():
        raise ApiError(0, "unknown_course", f"{ref}: usa curso/id, como git/1.1.")
    course = courses()[slug]
    name = course.resolve(wanted)
    cwd = Path.cwd()
    for place in (cwd, *cwd.parents):
        if place.name == name:
            return course, name, place
    return course, name, cwd / name


def is_local(ref: str) -> bool:
    return ref.partition("/")[0] in courses()


def solved_file(course: Course) -> Path:
    return platformdirs.user_state_path("rising") / course.slug / "solved"


def solved(course: Course) -> set[str]:
    try:
        return set(solved_file(course).read_text(encoding="utf-8").split()) & set(course.names)
    except FileNotFoundError:
        return set()


def mark_solved(course: Course, name: str) -> None:
    if name in solved(course):
        return
    path = solved_file(course)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as out:
        out.write(name + "\n")


def next_unsolved(course: Course) -> str | None:
    done = solved(course)
    return next((name for name in course.names if name not in done), None)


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
        raise ApiError(0, "no_bash", "bash is required. On Windows, use WSL.")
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
        raise ApiError(0, "exists", course.text("exists", target=target, ref=course.ref(name)))
    if source := source_of(course, name):
        target.mkdir(parents=True)
        starter = resources.files("rising") / "checks" / source / "starter.py"
        (target / code_file(name)).write_text(starter.read_text(encoding="utf-8"), encoding="utf-8")
    elif run_script(course, name, "setup.sh", target.parent, str(target)) != 0:
        raise ApiError(0, "setup_failed", course.text("failed", name=name))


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
        raise ApiError(0, "missing", course.text("missing", target=target, ref=course.ref(name)))
    if source := source_of(course, name):
        try:
            code = (target / code_file(name)).read_text(encoding="utf-8")
        except FileNotFoundError:
            raise ApiError(0, "no_file", f"No se encontró {code_file(name)}.") from None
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


def files(folder: Path) -> Iterator[tuple[str, int, int]]:
    for path, _, names in os.walk(folder):
        for name in names:
            try:
                stat = os.lstat(os.path.join(path, name))
            except FileNotFoundError:
                continue
            yield os.path.join(path, name), stat.st_mtime_ns, stat.st_size


def watch(course: Course, name: str, target: Path) -> int:
    """Check now and after each change in the exercise's directory, until it passes."""
    while True:
        status = check(course, name, target)
        if status == 0:
            return 0
        print(course.text("watching", name=name), flush=True)
        # Taken after the check, so what the check itself writes does not count.
        before = set(files(target))
        while set(files(target)) == before:
            time.sleep(POLL)


def listing(course: Course) -> None:
    done = solved(course)
    for module, names in course.modules:
        print(module)
        for name in names:
            mark = "✓" if name in done else " "
            print(f"  {mark} {short(name):<4} {course.title_of(name)}")
    print("\n" + course.text("count", done=len(done), total=len(course.names)))
