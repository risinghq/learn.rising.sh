set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

solver=c0d440350ccd2018659761336b1a2921ad6daac2
tree=c4ab2ffc4ea0105af872fd80b6f183504f8bc0e7

[ "$(git rev-parse --verify --quiet refs/heads/main)" = "$solver" ] &&
	pass "main ends at 'Add the solver'" ||
	fail "move main back to 'Add the solver'"

[ "$(git rev-parse --verify --quiet 'drift^')" = "$solver" ] &&
	[ "$(git log -1 --format=%s drift 2>/dev/null)" = "Add a drift correction" ] &&
	pass "drift holds 'Add a drift correction' on top of main" ||
	fail "create the branch drift with 'Add a drift correction' on top of main"

[ "$(git rev-parse --verify --quiet 'drift^{tree}')" = "$tree" ] &&
	pass "drift holds drift.py" ||
	fail "drift must hold the drift correction unchanged"

verdict
