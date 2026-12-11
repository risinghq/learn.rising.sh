#!/usr/bin/env bash
# Through the installed `rising`: every exercise fails with its starter and
# passes with its solution, and `read` serves the lessons and figures.
set -euo pipefail

course=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
root=$course/../..
work=$(mktemp -d)
server=
trap 'kill $server 2>/dev/null || true; rm -rf "$work"' EXIT

uv venv --quiet "$work/env"
env -u UV_LOCKED uv pip install --quiet --python "$work/env/bin/python" "$root/cli"
rising=$work/env/bin/rising
export HOME=$work/home XDG_STATE_HOME=$work/state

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
	cp "$root/exercises/$(cat "$dir/source")/solution.py" "$name/${name#*-}.py"
	if ! (cd "$name" && "$rising" test) >"$work/out" 2>&1; then
		echo "FAIL $name: test fails with the solution"
		cat "$work/out"
		status=1
		continue
	fi
	echo "ok   $name"
done

MPLBACKEND=Agg "$work/env/bin/python" "$course/../outputs.py" "$course"/lessons/*.md || status=1

"$rising" read computational-physics --no-browser --port 0 >"$work/url" &
server=$!
for _ in $(seq 150); do
	[ -s "$work/url" ] && break
	sleep 0.2
done
url=$(command grep -o 'http://[^ ]*' "$work/url")
for file in "$course"/lessons/*.md; do
	lesson=$(basename "$file" .md)
	# A lesson is a path of steps: join them until the server has no more.
	page=
	for step in $(seq 1 40); do
		part=$(curl -fsS "$url$lesson/$step") || break
		page+=$part
	done
	figure=$(command grep -A1 '^```figure' "$file" | sed -n 2p)
	if command grep -q '<math' <<<"$page" && command grep -q "figures/$figure.js" <<<"$page" &&
		curl -fsS "${url}figures/$figure.js" >/dev/null; then
		echo "ok   read serves $lesson and its figure"
	else
		echo "FAIL read: $lesson or its figure"
		status=1
	fi
done
if curl -fsS "${url}figures/../course.toml" --path-as-is >/dev/null 2>&1; then
	echo "FAIL read: serves a file outside lessons and figures"
	status=1
fi
exit "$status"
