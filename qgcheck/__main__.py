"""Grade one exercise and print the result as JSON: the check contract.

    python -m qgcheck EXERCISE_FOLDER CODE_FILE [--timeout SECONDS]

EXERCISE_FOLDER holds the exercise's `check.py`, and CODE_FILE is the learner's code. Stdout gets
one JSON object with the shape `qgcheck.grade` returns. The interpreter that runs this must have
the course's packages: the learner's code and the cases run in it. `rising test` and the remote
runner both call this command, so a check passes or fails the same way in both.
"""

import argparse
import json
import sys
from pathlib import Path

from qgcheck.runner import TIMEOUT, grade


def main() -> int:
    parser = argparse.ArgumentParser(prog="python -m qgcheck")
    parser.add_argument("folder", type=Path)
    parser.add_argument("code", type=Path)
    parser.add_argument("--timeout", type=float, default=TIMEOUT)
    args = parser.parse_args()
    code = args.code.read_text(encoding="utf-8")
    json.dump(grade(args.folder, code, mode="check", timeout=args.timeout), sys.stdout)
    return 0


if __name__ == "__main__":
    sys.exit(main())
