set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

step=f4fe36ac2b06cde35602d4d85f21f11d74964cbd
main=a1ecf01107438f662386ffbd962eb7f1d2c74f9c

[ "$(git rev-parse --verify --quiet refs/heads/small-step)" = "$step" ] &&
	pass "small-step holds 'Try a smaller time step'" ||
	fail "create the branch small-step at the commit 'Try a smaller time step'"

[ "$(git symbolic-ref --quiet HEAD)" = refs/heads/main ] &&
	pass "you are on main" ||
	fail "switch to main"

[ "$(git rev-parse --verify --quiet refs/heads/main)" = "$main" ] &&
	pass "main has not moved" ||
	fail "main must stay at 'Explain how to run it'"

verdict
