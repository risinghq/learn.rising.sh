"""Local courses: what is installed, and where the learner stands among its exercises.

A course is a folder with `course.toml` and `exercises/`. An exercise folder holds `readme.md`,
`hints.md` and one of two kinds of work. A shell exercise has `setup.sh TARGET`, which creates
the learner's directory, and `check.sh`, which runs inside it and exits 0 when the exercise is
solved. A Python exercise has `source`, the `lesson/exercise` whose starter and checks it uses.
A learner's directory is named after its exercise, which is how a command knows what it holds.
"""

import tomllib
from dataclasses import dataclass
from functools import cache
from importlib import resources
from pathlib import Path

from rising.errors import CliError
from rising.messages import say

# The wheel installs courses as plain files, so bash can run their scripts from this path.
COURSES = Path(str(resources.files("rising") / "courses"))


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
        return say(self.lang, key, **values)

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
        raise CliError(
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
        raise CliError("no_exercise", say("es", "outside"))
    slug, _, wanted = ref.partition("/")
    if slug not in courses():
        raise CliError("unknown_course", f"{ref}: usa curso/id, como git/1.1.")
    course = courses()[slug]
    name = course.resolve(wanted)
    cwd = Path.cwd()
    for place in (cwd, *cwd.parents):
        if place.name == name:
            return course, name, place
    return course, name, cwd / name
