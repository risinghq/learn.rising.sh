#!/usr/bin/env bash
# Through the built `rising` binary: every exercise fails with its starter and
# passes with its solution, and every lesson's code runs.
set -euo pipefail

course=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
root=$course/../..
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

rising=${RISING:-$root/cli/dist/rising}
# The working tree's courses as `rising` installs them, not a downloaded copy.
bun "$root/packages/course/src/build.ts" --installed "$root/courses" "$work/courses"
export HOME=$work/home XDG_STATE_HOME=$work/state XDG_DATA_HOME=$work/data \
	XDG_CONFIG_HOME=$work/config XDG_CACHE_HOME=$work/cache RISING_COURSES=$work/courses
# The course environment grades with this checkout's qgcheck, not the published one.
export RISING_GRADER=$root/qgcheck

status=0
mkdir "$work/learner"
cd "$work/learner"
for dir in "$course"/exercises/*/; do
	name=$(basename "$dir")
	"$rising" pull "computational-physics/${name%%-*}" >/dev/null
	place=computational-physics/$name
	if (cd "$place" && "$rising" test) >"$work/out" 2>&1; then
		echo "FAIL $name: test passes before any work"
		status=1
		continue
	fi
	cp "$dir/solution.py" "$place/${name#*-}.py"
	if ! (cd "$place" && "$rising" test) >"$work/out" 2>&1; then
		echo "FAIL $name: test fails with the solution"
		cat "$work/out"
		status=1
		continue
	fi
	echo "ok   $name"
done

MPLBACKEND=Agg "$rising" python --course computational-physics "$course/../outputs.py" "$course"/lessons/*.md || status=1

exit "$status"
