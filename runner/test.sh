#!/usr/bin/env bash
# Through the runner image, offline: every exercise of a Python course fails with its starter and
# passes with its solution, sent to `grade` as the app sends a learner's run.
#
#   runner/test.sh [SLUG]    computational-physics by default
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
slug=${1:-computational-physics}
rising=${RISING:-$root/cli/dist/rising}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# The course archive the bucket serves, and the course it unpacks to.
bun "$root/packages/course/src/build.ts" "$root/courses" "$work/site" >/dev/null
revision=$(jq -r --arg slug "$slug" '.[] | select(.slug == $slug) | .revision' "$work/site/courses/index.json")
archive=$work/site/courses/$slug/$revision/course.tar.gz
mkdir -p "$work/courses/$slug"
tar -xzf "$archive" -C "$work/courses/$slug"

image=$(RISING=$(realpath --relative-to="$root" "$rising") bash "$root/runner/image.sh" "$slug")
echo "image $image"

# Only `rising` gets these: other tools, such as a mise shim, keep their own state there.
learner() {
	XDG_STATE_HOME=$work/state XDG_DATA_HOME=$work/data XDG_CONFIG_HOME=$work/config \
		XDG_CACHE_HOME=$work/cache RISING_COURSES=$work/courses "$rising" "$@"
}

# Sends the exercise folder to the image and prints its record.
grade() {
	local name=$1 place=$2 run=$work/run
	rm -rf "$run"
	mkdir "$run"
	cp "$archive" "$run/course.tar.gz"
	cp -R "$place" "$run/exercise"
	tar -C "$run" -c course.tar.gz exercise |
		docker run --rm -i --network none "$image" "$slug" "$revision" "$name" || true
}

status=0
mkdir "$work/learner"
cd "$work/learner"
for dir in "$root/courses/$slug"/exercises/*/; do
	name=$(basename "$dir")
	learner pull "$slug/${name%%-*}" >/dev/null
	place=$slug/$name
	if ! grade "$name" "$place" | jq -e '.passed == false' >/dev/null; then
		echo "FAIL $name: the starter does not fail with a record"
		status=1
		continue
	fi
	cp "$dir/solution.py" "$place/${name#*-}.py"
	if ! grade "$name" "$place" >"$work/out" || ! jq -e '.passed == true' "$work/out" >/dev/null; then
		echo "FAIL $name: the solution does not pass"
		cat "$work/out"
		status=1
		continue
	fi
	echo "ok   $name"
done
exit "$status"
