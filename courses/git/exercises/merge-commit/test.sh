set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

main=1fb1eb8e7380a2c851f8cb98b5ee97c819105fd7
plot=c329681100febdf01b061a0cf4b6125347a4ad41
tree=856618bd2c02de187b6e2f49202ecbbb3428b782

[ "$(git rev-parse --verify --quiet 'main^1')" = "$main" ] &&
	[ "$(git rev-parse --verify --quiet 'main^2')" = "$plot" ] &&
	pass "main ends in a merge of plot" ||
	fail "merge plot into main; the merge commit has main and plot as parents"

[ "$(git rev-parse --verify --quiet refs/heads/plot)" = "$plot" ] &&
	pass "plot has not moved" ||
	fail "leave plot where it was"

[ "$(git rev-parse --verify --quiet 'main^{tree}')" = "$tree" ] &&
	pass "the merge holds simulate.py from main and plot.py from plot" ||
	fail "the merge must hold both branches' files as they are"

verdict
