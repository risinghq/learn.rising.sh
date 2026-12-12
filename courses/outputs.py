"""Run the Python of each lesson and compare it with the output the lesson shows.

The `python` blocks of a lesson run in order, as one program. A `text` block right after one
holds exactly what it prints. A block marked `python no-run` is shown but not run, for code
that needs an account or a QPU.
"""

import contextlib
import io
import os
import re
import sys
import traceback
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

FENCE = re.compile(r"^```([^\n]*)\n(.*?)^```$", re.M | re.S)


def lines(text: str) -> list[str]:
    return [line.rstrip() for line in text.rstrip().split("\n")]


def check(lesson: Path) -> bool:
    source = lesson.read_text(encoding="utf-8")
    blocks = list(FENCE.finditer(source))
    scope: dict[str, object] = {"__name__": "__main__"}
    good = True
    for at, block in enumerate(blocks):
        if block[1].strip() != "python":
            continue
        where = f"{lesson.name}:{source.count(chr(10), 0, block.start()) + 1}"
        printed = io.StringIO()
        try:
            with contextlib.redirect_stdout(printed):
                exec(compile(block[2], where, "exec"), scope)
        except Exception:
            print(f"FAIL {where}\n{traceback.format_exc()}")
            return False
        after = blocks[at + 1] if at + 1 < len(blocks) else None
        # Without a text block, the lesson leaves the output for the learner to find.
        if not after or after[1].strip() != "text" or source[block.end() : after.start()].strip():
            continue
        if lines(printed.getvalue()) != lines(after[2]):
            print(f"FAIL {where} prints\n{printed.getvalue()}but the lesson shows\n{after[2]}")
            good = False
    return good


if __name__ == "__main__":
    # Each lesson is its own program, so lessons run in parallel. A list, so that every lesson
    # reports and not only the first that fails. One BLAS thread per lesson: the pool already fills
    # every core, and set before any worker imports numpy.
    for name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
        os.environ.setdefault(name, "1")
    with ProcessPoolExecutor() as pool:
        results = list(pool.map(check, map(Path, sys.argv[1:])))
    sys.exit(0 if all(results) else 1)
