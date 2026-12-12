"""Installed courses: what is there, and where the learner stands among its exercises.

A course is a folder with `course.toml` and `exercises/`, and often `lessons/` and `figures/`.
Every exercise folder holds `readme.md` and `hints.md`. A Python exercise adds `starter.py`,
which becomes the learner's file, and `check.py`, which qgcheck grades it with. A shell exercise
adds `setup.sh TARGET`, which creates the learner's directory, and `check.sh`, which runs inside
it and exits 0 when the exercise is solved. A learner's directory is named after its exercise,
which is how a command knows what it holds.
"""

import os
import tomllib
from dataclasses import dataclass
from functools import cache
from pathlib import Path

import platformdirs

from rising import install
from rising.errors import CliError
from rising.messages import say


def home() -> Path:
    """Where courses live: `RISING_COURSES`, for authors and tests, else the user's data folder."""
    if local := os.environ.get("RISING_COURSES"):
        return Path(local)
    return platformdirs.user_data_path("rising") / "courses"


def downloads() -> bool:
    """A local courses folder is the author's: `rising` never downloads into it."""
    return "RISING_COURSES" not in os.environ


@dataclass(frozen=True)
class Runtime:
    """The Python version and packages the course's code runs with; see `rising.runtime`."""

    python: str
    packages: list[str]


@dataclass(frozen=True)
class Course:
    slug: str
    title: str
    lang: str
    min_git: str | None
    # None for a course with only shell exercises.
    runtime: Runtime | None
    modules: list[tuple[str, list[str]]]

    @property
    def folder(self) -> Path:
        return home() / self.slug

    @property
    def names(self) -> list[str]:
        return [name for _, names in self.modules for name in names]

    def text(self, key: str, **values: object) -> str:
        return say(self.lang, key, **values)

    def path(self, name: str) -> Path:
        return self.folder / "exercises" / name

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
        raise CliError(
            "unknown_exercise",
            self.text("unknown", ref=f"{self.slug}/{wanted}", course=self.slug),
        )


def short(name: str) -> str:
    """The id a learner types: "1.3" or "03"."""
    return name.split("-", 1)[0]


def load(manifest: Path) -> Course:
    data = tomllib.loads(manifest.read_text(encoding="utf-8"))
    runtime = data.get("runtime")
    return Course(
        slug=manifest.parent.name,
        title=data["title"],
        lang=data["lang"],
        min_git=data.get("min_git"),
        runtime=Runtime(runtime["python"], runtime.get("packages", [])) if runtime else None,
        modules=[(module["title"], module["exercises"]) for module in data["modules"]],
    )


@cache
def courses() -> dict[str, Course]:
    return {path.parent.name: load(path) for path in sorted(home().glob("*/course.toml"))}


def get(slug: str) -> Course:
    """The installed course `slug`, downloaded first when it is not installed yet."""
    if slug not in courses() and downloads():
        install.fetch(slug, home())
        courses.cache_clear()
    if slug not in courses():
        raise CliError("unknown_course", f"{slug}: no hay un curso con ese nombre.")
    return courses()[slug]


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
        raise CliError("no_exercise", say("es", "outside"))
    slug, _, wanted = ref.partition("/")
    if not wanted:
        raise CliError("unknown_course", f"{ref}: usa curso/id, como git/1.1.")
    course = get(slug)
    name = course.resolve(wanted)
    cwd = Path.cwd()
    for place in (cwd, *cwd.parents):
        if place.name == name:
            return course, name, place
    return course, name, cwd / name
