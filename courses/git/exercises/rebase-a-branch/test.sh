set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

main=33e8fc167b37ac485f12210d771ee775dbbf6e0f
tree=3f0bc10d51231da4e23bf8efe9d8728a075d19db
first=470b2cdecb828172137df27c9e0eb6ec85172f9c

[ "$(git rev-parse --verify --quiet refs/heads/main)" = "$main" ] &&
	pass "main has not moved" ||
	fail "main must stay at 'Add the readme'; rebase noise, not main"

[ "$(git rev-parse --verify --quiet 'noise~2')" = "$main" ] &&
	pass "noise starts at the tip of main" ||
	fail "put the two commits of noise on top of main"

[ -z "$(git rev-list --merges main..noise 2>/dev/null)" ] &&
	pass "noise has no merge commit" ||
	fail "noise has a merge commit; rebase instead of merging"

[ "$(git log --format=%s main..noise 2>/dev/null | tr '\n' '|')" = "Draw Gaussian noise|Seed the noise|" ] &&
	pass "noise keeps its two commits and their messages" ||
	fail "noise must hold 'Seed the noise' and then 'Draw Gaussian noise'"

[ "$(git rev-parse --verify --quiet 'noise~1^{tree}')" = "$first" ] &&
	[ "$(git rev-parse --verify --quiet 'noise^{tree}')" = "$tree" ] &&
	pass "each commit holds the readme from main and its own change" ||
	fail "each rebased commit must hold its own change on top of main"

verdict
