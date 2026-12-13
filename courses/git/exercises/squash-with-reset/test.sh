set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

base=58d9b4ef9778cb3e847c9fc0ea0cb24bf6d80c1c
tree=92ffa591747fa01d36838ff3612a487711119d83

count=$(git rev-list --count main 2>/dev/null)
[ "${count:-0}" = 2 ] &&
	pass "main has 2 commits" ||
	fail "main must have 2 commits: the oscillator and damping (has ${count:-0})"

[ "$(git rev-parse --verify --quiet 'main^')" = "$base" ] &&
	pass "the first commit is unchanged" ||
	fail "keep 'Add the oscillator' as it is"

[ "$(git rev-parse --verify --quiet 'main^{tree}')" = "$tree" ] &&
	pass "the last commit holds the fixed damping" ||
	fail "the last commit must hold oscillator.py with both typos fixed"

[ "$(git log -1 --format=%s main 2>/dev/null)" = "Add damping" ] &&
	pass "the last commit is 'Add damping'" ||
	fail "name the last commit 'Add damping'"

verdict
