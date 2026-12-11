"""`rising watch`: check an exercise again each time its directory changes."""

import os
import time
from collections.abc import Iterator
from pathlib import Path

from rising.course import Course
from rising.exercise import check

POLL = 0.5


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
