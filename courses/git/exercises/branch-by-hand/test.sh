set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

figure=12983d67a304f227d894c53070f34ed046da5b62
main=116229cb808e23d4a09f7ba50efc582c8da81097

[ "$(git rev-parse --verify --quiet refs/heads/paper)" = "$figure" ] &&
	pass "paper points at 'Add the figure script'" ||
	fail "create the branch paper at the commit 'Add the figure script'"

[ "$(git symbolic-ref --quiet HEAD)" = refs/heads/main ] &&
	pass "you are still on main" ||
	fail "stay on main; update-ref does not switch branches"

[ "$(git rev-parse --verify --quiet refs/heads/main)" = "$main" ] &&
	pass "main has not moved" ||
	fail "main must stay where it was"

verdict
