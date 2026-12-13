set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

count=$(git rev-list --count main 2>/dev/null)
if [ "${count:-0}" != 2 ]; then
	fail "main must have exactly 1 new commit on top of 'Fit the peak with a Gaussian' (has $((${count:-1} - 1)))"
	verdict
fi
pass "main has 1 new commit"

[ "$(git log -1 --format=%B main | sed '/^$/d')" = "Explain how to run the fit" ] &&
	pass "the message is 'Explain how to run the fit'" ||
	fail "the commit's message must be exactly 'Explain how to run the fit'"

changed=$(git diff-tree --no-commit-id --name-only -r main | tr '\n' ' ')
[ "$changed" = "readme.md " ] &&
	pass "the commit changes only readme.md" ||
	fail "the commit must change only readme.md; it changes: $changed"

show main readme.md | command grep -q 'python fit.py spectrum.csv' &&
	pass "readme.md explains how to run the fit" ||
	fail "the commit must keep the line about running the fit in readme.md"

if [ ! -f notes.txt ]; then
	fail "notes.txt must stay on disk"
elif git ls-files --error-unmatch notes.txt >/dev/null 2>&1; then
	fail "notes.txt must not be staged"
else
	pass "notes.txt is on disk and not staged"
fi

git diff --quiet HEAD -- fit.py && git diff --cached --quiet -- fit.py &&
	pass "fit.py is the same as in the last commit" ||
	fail "fit.py must be the same as in the last commit, in the index and on disk"

verdict
