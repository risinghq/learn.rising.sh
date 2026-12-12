#!/usr/bin/env bash
# Through the installed `rising`: every exercise fails with its starter and
# passes with its solution, and every lesson's code runs. tests/ checks what the
# reader shows of the course.
set -euo pipefail

course=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
root=$course/../..
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

uv venv --quiet "$work/env"
env -u UV_LOCKED uv pip install --quiet --python "$work/env/bin/python" "$root/cli"
rising=$work/env/bin/rising
# The working tree's courses as `rising` installs them, not a downloaded copy.
bun "$root/packages/course/src/build.ts" --installed "$root/courses" "$work/courses"
export HOME=$work/home XDG_STATE_HOME=$work/state RISING_COURSES=$work/courses
# The course environment grades with this checkout's qgcheck, not the published one.
export RISING_GRADER=$root/qgcheck

status=0
mkdir "$work/learner"
cd "$work/learner"
for dir in "$course"/exercises/*/; do
	name=$(basename "$dir")
	"$rising" pull "computational-physics/${name%%-*}" >/dev/null
	if (cd "$name" && "$rising" test) >"$work/out" 2>&1; then
		echo "FAIL $name: test passes before any work"
		status=1
		continue
	fi
	cp "$dir/solution.py" "$name/${name#*-}.py"
	if ! (cd "$name" && "$rising" test) >"$work/out" 2>&1; then
		echo "FAIL $name: test fails with the solution"
		cat "$work/out"
		status=1
		continue
	fi
	echo "ok   $name"
done

MPLBACKEND=Agg "$rising" python --course computational-physics "$course/../outputs.py" "$course"/lessons/*.md || status=1

exit "$status"
