set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

plot=8a51423c21b6d549bba24768ff43272383cf1444
tree=7f1805526171af145f96f98fd45b37324f3dae0b

[ "$(git rev-parse --verify --quiet 'main^')" = "$plot" ] &&
	pass "main keeps its history and adds one commit" ||
	fail "add one commit on top of 'Add the plot'; do not rewrite history"

[ "$(git rev-parse --verify --quiet 'main^{tree}')" = "$tree" ] &&
	pass "the new commit undoes the change to Euler and keeps the plot" ||
	fail "the new commit must undo 'Change the integrator to Euler' and nothing else"

verdict
