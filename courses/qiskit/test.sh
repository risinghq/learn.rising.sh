#!/usr/bin/env bash
# Through the installed `rising`: every exercise folder is listed in course.toml
# and pulls, one exercise fails with its starter and passes with its solution,
# and `read` serves the lessons and figures.
set -euo pipefail

course=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
root=$course/../..
work=$(mktemp -d)
server=
trap 'kill $server 2>/dev/null || true; rm -rf "$work"' EXIT

uv venv --quiet "$work/env"
env -u UV_LOCKED uv pip install --quiet --python "$work/env/bin/python" "$root/cli"
export rising=$work/env/bin/rising course root work
# The working tree's courses as `rising` installs them, not a downloaded copy.
bun "$root/packages/course/src/build.ts" --installed "$root/courses" "$work/courses"
export HOME=$work/home XDG_STATE_HOME=$work/state RISING_COURSES=$work/courses
# The course environment grades with this checkout's qgcheck, not the published one.
export RISING_GRADER=$root/qgcheck

status=0
listed=$(command grep -o '"[0-9]*\.[0-9]*-[^"]*"' "$course/course.toml" | tr -d '"' | sort)
folders=$(find "$course/exercises" -mindepth 1 -maxdepth 1 -printf '%f\n' | sort)
if [ "$listed" != "$folders" ]; then
	echo "FAIL course.toml and exercises/ differ"
	diff <(echo "$listed") <(echo "$folders") || true
	status=1
fi

# shellcheck disable=SC2329 # xargs runs it.
pull() {
	name=$1
	# `rising` treats a folder named after an exercise as that exercise.
	mkdir -p "$work/learner/in-$name"
	cd "$work/learner/in-$name"
	"$rising" pull "qiskit/${name%%-*}" >/dev/null
	if [ ! -f "$name/${name#*-}.py" ]; then
		echo "FAIL $name: pull wrote no ${name#*-}.py"
		return 1
	fi
}
export -f pull
# shellcheck disable=SC2016
xargs -P "$(nproc)" -I{} bash -c 'pull "$1"' _ {} <<<"$folders" || status=1

# tests/exercises_test.py grades every starter and solution in-process; one
# exercise through `rising test` covers the CLI's side of grading.
name=$(head -1 <<<"$folders")
cd "$work/learner/in-$name/$name"
if "$rising" test >"$work/out" 2>&1; then
	echo "FAIL $name: test passes before any work"
	status=1
fi
cp "$course/exercises/$name/solution.py" "${name#*-}.py"
if ! "$rising" test >"$work/out" 2>&1; then
	echo "FAIL $name: test fails with the solution"
	cat "$work/out"
	status=1
fi
cd "$root"

MPLBACKEND=Agg "$rising" python --course qiskit "$course/../outputs.py" "$course"/lessons/*.md || status=1

"$rising" read qiskit --no-browser --port 0 >"$work/url" &
server=$!
for _ in $(seq 150); do
	[ -s "$work/url" ] && break
	sleep 0.2
done
url=$(command grep -o 'http://[^ ]*' "$work/url")
for file in "$course"/lessons/*.md; do
	lesson=$(basename "$file" .md)
	if ! curl -fsS "$url$lesson" >/dev/null; then
		echo "FAIL read: $lesson"
		status=1
		continue
	fi
	# shellcheck disable=SC2013 # A figure name is one word.
	for figure in $(command grep -A1 '^```figure' "$file" | command grep -v '^[`-]'); do
		if ! curl -fsS "${url}figures/$figure.js" >/dev/null; then
			echo "FAIL read: $lesson has no figure $figure"
			status=1
		fi
	done
done
[ "$status" = 0 ] && echo "ok   $(wc -l <<<"$folders") exercises"
exit "$status"
