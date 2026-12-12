"""What a course contains: its lessons, steps, exercises and units. No HTML and no progress.

A lesson is `lessons/*.md`. The syllabus cuts each lesson at its `##` headings into reading
steps, then adds one step per exercise the lesson names, so the learner reads a little, then does
a task.

A lesson names its exercises in `exercise` blocks (one id per line) or, without a block, by
mentioning `<course>/<id>`. An exercise belongs to the first lesson that names it. The course home
groups lessons into the units of `course.toml`.
"""

import re
import tomllib
from dataclasses import dataclass
from functools import cached_property
from pathlib import Path

from markdown_it import MarkdownIt

EXERCISE_BLOCK = re.compile(r"^```exercise\n(.*?)^```\n?", re.S | re.M)
PULL_LINE = re.compile(r"^(rising pull .*|cd \S+)\n?", re.MULTILINE)
TEST_PARAGRAPH = re.compile(r"\n*Run `rising test`[^\n]*(\n[^\n]+)*\s*\Z")


def heading(line: str) -> str:
    return line.lstrip("# ").strip()


def unnumbered(title: str) -> str:
    """A title without its leading "3. ": the page shows its own position."""
    return re.sub(r"^\d+\.\s+", "", title)


def short(name: str) -> str:
    """The id a learner types: "1.3" or "03"."""
    return name.split("-", 1)[0]


def without_commands(task: str) -> str:
    """The task text without the pull and test steps the exercise panel already shows. A readme
    ends with `rising pull ...`, `cd ...` and a "Run `rising test`" paragraph; the panel prints
    them once, with the folder to enter."""
    task = TEST_PARAGRAPH.sub("\n", task)
    task = re.sub(r"```sh\n.*?```", _without_pull, task, flags=re.S)
    return re.sub(r"```sh\n\s*```\n*", "", task)


def _without_pull(block: re.Match[str]) -> str:
    text = block.group(0)
    return PULL_LINE.sub("", text) if "rising pull" in text else text


def sections(text: str) -> list[tuple[str, str]]:
    """Cut a lesson at its `##` headings. A section is a title and the Markdown under its heading;
    the reader shows the title itself. A section with nothing but `exercise` blocks under its
    heading is dropped."""
    lines = text.splitlines()
    starts = [
        token.map[0]
        for token in MarkdownIt("commonmark").parse(text)
        if token.type == "heading_open" and token.tag == "h2" and token.map
    ]
    found = []
    for begin, end in zip([0, *starts], [*starts, len(lines)], strict=False):
        chunk = lines[begin:end]
        body = "\n".join(chunk[1:])
        if chunk and EXERCISE_BLOCK.sub("", body).strip():
            title = heading(chunk[0])
            if begin == 0:
                title = unnumbered(title)
            found.append((title, body))
    return found


@dataclass(frozen=True)
class Step:
    """One page of a lesson: a piece of reading, or one exercise."""

    title: str
    text: str = ""
    exercise: str = ""


@dataclass(frozen=True)
class Syllabus:
    """The content of one course folder."""

    path: Path
    title: str
    lang: str

    @property
    def slug(self) -> str:
        return self.path.name

    @property
    def lessons(self) -> list[Path]:
        return sorted((self.path / "lessons").glob("*.md"))

    @property
    def figures(self) -> list[Path]:
        return sorted((self.path / "figures").glob("*.js"))

    @cached_property
    def modules(self) -> list[tuple[str, list[str]]]:
        data = tomllib.loads((self.path / "course.toml").read_text(encoding="utf-8"))
        return [(module["title"], module["exercises"]) for module in data["modules"]]

    @property
    def names(self) -> list[str]:
        return [name for _, names in self.modules for name in names]

    def resolve(self, wanted: str) -> str | None:
        padded = wanted.zfill(2) if wanted.isdigit() else wanted
        return next((name for name in self.names if padded in (name, short(name))), None)

    def exercise_file(self, name: str, file: str) -> list[str]:
        path = self.path / "exercises" / name / file
        return path.read_text(encoding="utf-8").splitlines() if path.is_file() else []

    def exercise_title(self, name: str) -> str:
        return heading(self.exercise_file(name, "readme.md")[0])

    def task(self, name: str) -> str:
        """The readme of an exercise without its title and without the commands."""
        return without_commands("\n".join(self.exercise_file(name, "readme.md")[1:]))

    def hints(self, name: str) -> str:
        return "\n".join(self.exercise_file(name, "hints.md")[1:])

    def named_in(self, text: str) -> list[str]:
        """The exercises a lesson names: its `exercise` blocks, else its `<course>/<id>` mentions."""
        blocks = EXERCISE_BLOCK.findall(text)
        if blocks:
            names = [self.resolve(item) for block in blocks for item in block.split()]
            if None in names:
                raise ValueError(f"{self.slug}: a lesson names an unknown exercise")
        else:
            mentions = re.findall(rf"\b{re.escape(self.slug)}/(\d+(?:\.\d+)?)\b", text)
            names = [self.resolve(item) for item in mentions]
        return list(dict.fromkeys(name for name in names if name))

    @cached_property
    def plan(self) -> dict[str, list[Step]]:
        """The steps of each lesson, in course order. An exercise belongs to the first lesson
        that names it."""
        taken: set[str] = set()
        plan = {}
        for lesson in self.lessons:
            text = lesson.read_text(encoding="utf-8")
            reading = [Step(title, body) for title, body in sections(text)]
            fresh = [name for name in self.named_in(text) if name not in taken]
            taken.update(fresh)
            plan[lesson.stem] = reading + [Step(self.exercise_title(n), exercise=n) for n in fresh]
        return plan

    def exercises_of(self, stem: str) -> list[str]:
        return [step.exercise for step in self.plan[stem] if step.exercise]

    @cached_property
    def units(self) -> list[tuple[str, list[str]]]:
        """Lessons grouped by the unit of their first exercise. A lesson without an exercise
        stays with the lesson before it."""
        unit_of = {name: title for title, names in self.modules for name in names}
        units: list[tuple[str, list[str]]] = []
        current = self.modules[0][0]
        for lesson in self.lessons:
            names = self.exercises_of(lesson.stem)
            current = unit_of[names[0]] if names else current
            if not units or units[-1][0] != current:
                units.append((current, []))
            units[-1][1].append(lesson.stem)
        return units

    def sequence(self) -> list[tuple[str, int]]:
        """Every step of the course in order, as (lesson, step number from 1)."""
        return [(stem, i) for stem, steps in self.plan.items() for i in range(1, len(steps) + 1)]

    def lesson_title(self, stem: str) -> str:
        first = (self.path / "lessons" / f"{stem}.md").read_text(encoding="utf-8").splitlines()[0]
        return unnumbered(heading(first))
