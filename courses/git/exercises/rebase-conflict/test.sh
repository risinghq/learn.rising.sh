set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

# main, as setup.sh leaves it.
main=105d811c18e861ee0ec6171c8aaa98d23083a9f5

settings() {
	show "$1" settings.py | python3 -c '
import sys
ns = {}
exec(sys.stdin.read(), ns)
print(ns.get("dt"), ns.get("steps"))
' 2>/dev/null
}

[ -d "$(git rev-parse --git-path rebase-merge)" ] &&
	fail "the rebase is still running; finish it with 'git rebase --continue'"

[ "$(git rev-parse main)" = "$main" ] &&
	pass "main has not moved" ||
	fail "main must stay at 'Write the units beside the settings'"

expected='Halve the time step
Double the number of steps
Compute the energy'
[ "$(git rev-parse tuning~3 2>/dev/null)" = "$main" ] &&
	[ "$(git log --reverse --format=%s "$main..tuning")" = "$expected" ] &&
	pass "tuning has its three commits on top of main" ||
	fail "tuning must have its three commits, with the same messages, on top of main"

first=$(settings tuning~2)
[ "$first" = "0.005 1000" ] &&
	pass "the first commit changes only dt" ||
	fail "after 'Halve the time step', dt and steps must be 0.005 and 1000 (got: ${first:-a Python error})"

last=$(settings tuning)
[ "$last" = "0.005 2000" ] &&
	pass "settings.py has the values from tuning" ||
	fail "at the end, dt and steps must be 0.005 and 2000 (got: ${last:-a Python error})"

file=$(show tuning settings.py)
printf '%s\n' "$file" | command grep -q '^dt.*# s$' &&
	printf '%s\n' "$file" | command grep -q '^steps.*# one run$' &&
	pass "settings.py has the comments from main" ||
	fail "settings.py must keep the comments '# s' and '# one run'"

verdict
