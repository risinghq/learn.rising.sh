#!/usr/bin/env bash
# For every exercise of the Git course, through the built `rising` binary:
# create it, expect `hint` to print the hints and `test` to fail. When solutions
# are given, apply one and expect `test` to pass. Then check the manifest, the
# progress commands, `watch` and that setup is deterministic.
#
# The solutions are not public. Point GIT_COURSE_SOLUTIONS at a directory of
# ID.sh files to run the full test.
set -euo pipefail

course=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
root=$course/../..
exercises=$course/exercises
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
solutions=${GIT_COURSE_SOLUTIONS:-}

rising=${RISING:-$root/cli/dist/rising}

# Solutions run git porcelain, so they need an identity and no user hooks.
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=Tester GIT_AUTHOR_EMAIL=tester@example.org
export GIT_COMMITTER_NAME=Tester GIT_COMMITTER_EMAIL=tester@example.org
# Progress and downloads go here, not into the tester's own folders. macOS
# ignores the XDG variables, so HOME moves too.
export HOME=$work/home XDG_STATE_HOME=$work/state XDG_DATA_HOME=$work/data \
	XDG_CONFIG_HOME=$work/config XDG_CACHE_HOME=$work/cache
# The working tree's courses as `rising` installs them. CI's platform jobs have
# no bun: they set RISING_COURSES to the unpacked archive a learner downloads.
if [ -z "${RISING_COURSES:-}" ]; then
	bun "$root/packages/course/src/build.ts" --installed "$root/courses" "$work/courses"
	export RISING_COURSES=$work/courses
fi

status=0
mkdir "$work/learner"
cd "$work/learner"
# `rising pull` creates each exercise in ./git/.
for dir in "$exercises"/[0-9]*/; do
	name=$(basename "$dir")
	id=${name%%-*}
	"$rising" pull "git/$id" >/dev/null
	# Captured, not piped: `grep -q` exits at the first match and the writer
	# then fails on the closed pipe.
	if ! command grep -q '^# Hints' <<<"$(cd "git/$name" && "$rising" hint)"; then
		echo "FAIL $name: rising hint does not print the hints"
		status=1
		continue
	fi
	if (cd "git/$name" && "$rising" test) >"$work/out" 2>&1; then
		echo "FAIL $name: test passes before any work"
		status=1
		continue
	fi
	if [ -z "$solutions" ]; then
		echo "ok   $name fails before any work"
		continue
	fi
	if ! (cd "git/$name" && bash "$solutions/$id.sh" && "$rising" test) >"$work/out" 2>&1; then
		echo "FAIL $name: test fails after the solution"
		cat "$work/out"
		status=1
		continue
	fi
	echo "ok   $name"
done

# course.toml names every exercise exactly once, and nothing else.
listed=$(command grep -oE '^  "[0-9][^"]*"' "$course/course.toml" | tr -d ' "' | sort)
present=$(for dir in "$exercises"/[0-9]*/; do basename "$dir"; done | sort)
if [ "$listed" = "$present" ]; then
	echo "ok   course.toml lists every exercise once"
else
	echo "FAIL course.toml and the exercises folder differ:"
	diff <(printf '%s\n' "$listed") <(printf '%s\n' "$present") || true
	status=1
fi

# A solved exercise gets a mark in list, and next moves past it.
total=$(printf '%s\n' "$present" | wc -l | tr -d ' ')
mkdir "$work/progress"
if [ -n "$solutions" ]; then
	want_list="$total of $total solved."
	want_next="You solved every exercise."
else
	want_list="0 of $total solved."
	want_next="Ready. Go into 1.1-three-places"
fi
if command grep -qF "$want_list" <<<"$("$rising" list git)" &&
	command grep -qF "$want_next" <<<"$(cd "$work/progress" && "$rising" next git)"; then
	echo "ok   list and next follow progress"
else
	echo "FAIL list or next: expected '$want_list' and '$want_next'"
	status=1
fi

# watch checks again after a change and stops when the exercise passes.
if [ -n "$solutions" ]; then
	(cd git/1.1-three-places && "$rising" reset >/dev/null)
	# macOS has no `timeout`, so both waits count their own seconds.
	(cd git/1.1-three-places && exec "$rising" watch) >"$work/watch" 2>&1 &
	watcher=$!
	for _ in $(seq 150); do
		command grep -q '^Watching' "$work/watch" 2>/dev/null && break
		sleep 0.2
	done
	(cd git/1.1-three-places && bash "$solutions/1.1.sh") >/dev/null 2>&1
	for _ in $(seq 150); do
		kill -0 "$watcher" 2>/dev/null || break
		sleep 0.2
	done
	kill "$watcher" 2>/dev/null || true
	if wait "$watcher" && command grep -qF 'Solved.' "$work/watch"; then
		echo "ok   watch passes after the change"
	else
		echo "FAIL watch did not see the solution"
		cat "$work/watch"
		status=1
	fi
fi

# Two setups of the same exercise give the same commit, so every participant
# sees the same hashes on the projector, and checks can store hashes.
for id in 03 06 1.3 1.4 2.3 3.1 3.2 3.3 3.4 4.1 4.2 4.3 4.4 5.1 5.2; do
	setup=("$exercises/$id"-*/setup.sh)
	a=$(bash "${setup[0]}" "$work/det-a-$id" && git -C "$work/det-a-$id" rev-parse HEAD)
	b=$(bash "${setup[0]}" "$work/det-b-$id" && git -C "$work/det-b-$id" rev-parse HEAD)
	if [ "$a" = "$b" ]; then
		echo "ok   setup $id is deterministic"
	else
		echo "FAIL setup $id gave $a and $b"
		status=1
	fi
done

if [ -z "$solutions" ]; then
	echo "GIT_COURSE_SOLUTIONS is not set: solutions were not applied."
fi
exit "$status"
