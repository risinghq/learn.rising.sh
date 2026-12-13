set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

# The commit setup.sh makes, and simulate.py after the fix alone and after the
# fix and the new function.
start=04f93e1cce0f5a373e8e3b63a6a302c4463bd297
fixed=4dfbec04dd048ed651a0de50764e04d268a588cc
both=5e9f6197dc4e67d7e01d56f32c66296ff19efb09

count=$(git rev-list --count "$start..main" 2>/dev/null)
if [ "$(git rev-parse main~2 2>/dev/null)" != "$start" ] || [ "$count" != 2 ]; then
	fail "main must have exactly 2 new commits on top of 'Integrate the oscillator' (has ${count:-0})"
	verdict
fi
pass "main has 2 new commits"

[ "$(git log -1 --format=%B main~1 | sed '/^$/d')" = "Fix the sign of the potential energy" ] &&
	pass "the first message is 'Fix the sign of the potential energy'" ||
	fail "the first commit's message must be exactly 'Fix the sign of the potential energy'"

[ "$(git log -1 --format=%B main | sed '/^$/d')" = "Add the analytic period" ] &&
	pass "the second message is 'Add the analytic period'" ||
	fail "the second commit's message must be exactly 'Add the analytic period'"

[ "$(git rev-parse main~1:simulate.py)" = "$fixed" ] &&
	pass "the first commit has the sign fix and nothing else" ||
	fail "the first commit must change only the sign of the potential energy"

[ "$(git rev-parse main:simulate.py)" = "$both" ] &&
	pass "the second commit adds period() and nothing else" ||
	fail "the second commit must add only period()"

show main simulate.py | command grep -q 'print(' &&
	fail "the debug print must not be committed" ||
	pass "the debug print is not committed"

files=$(git ls-tree --name-only main | tr '\n' ' ')
[ "$files" = "readme.md simulate.py " ] &&
	pass "no other file is committed" ||
	fail "commit only simulate.py; main has: $files"

verdict
