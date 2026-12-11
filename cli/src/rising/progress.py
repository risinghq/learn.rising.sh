"""Which exercises a learner has solved. One file per course in the user's state directory."""

from pathlib import Path

import platformdirs

from rising.course import Course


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
