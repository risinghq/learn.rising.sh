"""Every course compiles into data the reader can show in full."""

import re
from pathlib import Path

import pytest
from rising.content import compiler

COURSES = sorted(p.parent for p in Path("courses").glob("*/course.toml"))

type Compiled = tuple[Path, compiler.Json]


@pytest.fixture(scope="module", params=COURSES, ids=lambda p: p.name)
def course(request: pytest.FixtureRequest) -> Compiled:
    folder: Path = request.param
    return folder, compiler.course(folder)


def test_every_lesson_has_steps_with_content(course: Compiled) -> None:
    _, data = course
    for lesson in data["lessons"]:
        assert lesson["steps"], lesson["id"]
        for step in lesson["steps"]:
            body = step["exercise"]["task"] if "exercise" in step else step["html"]
            assert body.strip(), f"{lesson['id']}: {step['title']}"


def test_units_name_existing_lessons(course: Compiled) -> None:
    _, data = course
    lessons = {lesson["id"] for lesson in data["lessons"]}
    for unit in data["units"]:
        assert set(unit["lessons"]) <= lessons, unit["title"]


def test_every_figure_a_lesson_draws_exists(course: Compiled) -> None:
    folder, data = course
    for lesson in data["lessons"]:
        html = "".join(step.get("html", "") for step in lesson["steps"])
        for name in re.findall(r'data-figure="([^"]+)"', html):
            assert name in data["figures"], f"{lesson['id']}: {name}"
            assert (folder / "figures" / f"{name}.js").is_file()
