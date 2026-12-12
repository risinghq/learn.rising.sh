"""Compile a course folder into the data the reader shows: `course.json`.

    python -m rising.content.compiler COURSES_DIR OUT_DIR

The reader app is the only consumer. `rising read` compiles the chosen course in memory and serves
it as `/api/course`. The public site writes `OUT_DIR/courses.json` (the catalog), and for each
course `OUT_DIR/<slug>/course.json` plus its figure scripts.

A course is units of lessons, and a lesson is steps. A step is reading (`html`) or one exercise
(`exercise`), whose task and hints are already HTML. Everything here is content: no progress, no
interface words, no links.
"""

import json
import shutil
import sys
import tomllib
from pathlib import Path
from typing import Any

from rising.content import markdown
from rising.content.syllabus import Step, Syllabus, short, unnumbered

type Json = dict[str, Any]


def manifest(folder: Path) -> Json:
    return tomllib.loads((folder / "course.toml").read_text(encoding="utf-8"))


def syllabus(folder: Path) -> Syllabus:
    data = manifest(folder)
    return Syllabus(folder, data["title"], data["lang"])


def step(course: Syllabus, item: Step) -> Json:
    if not item.exercise:
        return {"title": item.title, "html": markdown.render(item.text)}
    return {
        "title": item.title,
        "exercise": {
            "name": item.exercise,
            "id": short(item.exercise),
            "task": markdown.render(course.task(item.exercise)),
            "hints": [markdown.render(hint) for hint in hint_items(course.hints(item.exercise))],
        },
    }


def hint_items(text: str) -> list[str]:
    """The top-level bullets of a hints file, one hint each, so the reader can show one at a time.

    A hints file is a heading and a list; a file without a list is one hint.
    """
    items: list[list[str]] = []
    for line in text.splitlines():
        if line.startswith("#"):
            continue
        if line.startswith(("- ", "* ")):
            items.append([line[2:]])
        elif items:
            items[-1].append(line.strip())
    if not items:
        return [text] if text.strip() else []
    return ["\n".join(item).strip() for item in items]


def course(folder: Path) -> Json:
    found = syllabus(folder)
    data = manifest(folder)
    summaries = {module["title"]: module.get("summary", "") for module in data["modules"]}
    return {
        "slug": found.slug,
        "title": found.title,
        "lang": found.lang,
        "tagline": data.get("tagline", ""),
        "summary": data.get("summary", ""),
        "units": [
            {"title": unnumbered(title), "summary": summaries[title], "lessons": stems}
            for title, stems in found.units
        ],
        "lessons": [
            {
                "id": stem,
                "title": found.lesson_title(stem),
                "steps": [step(found, item) for item in steps],
            }
            for stem, steps in found.plan.items()
        ],
        "figures": [figure.stem for figure in found.figures],
    }


def card(data: Json) -> Json:
    """A course's line in the catalog."""
    lessons = data["lessons"]
    return {
        "slug": data["slug"],
        "title": data["title"],
        "lang": data["lang"],
        "tagline": data["tagline"],
        "first": {"id": lessons[0]["id"], "title": lessons[0]["title"]} if lessons else None,
        "lessons": len(lessons),
        "exercises": sum("exercise" in item for lesson in lessons for item in lesson["steps"]),
    }


def write(path: Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")


def build(courses: Path, out: Path) -> None:
    cards = []
    for folder in sorted(path.parent for path in courses.glob("*/course.toml")):
        if not (folder / "lessons").is_dir():
            continue
        data = course(folder)
        write(out / data["slug"] / "course.json", data)
        if (folder / "figures").is_dir():
            shutil.copytree(folder / "figures", out / data["slug"] / "figures", dirs_exist_ok=True)
        cards.append(card(data))
    write(out / "courses.json", cards)


if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]))
