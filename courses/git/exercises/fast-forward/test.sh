set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

units=34bf827c0a1612b27bd08ccd3f9f2e3acb1d1f1d

[ "$(git rev-parse --verify --quiet refs/heads/main)" = "$units" ] &&
	pass "main points at the tip of units" ||
	fail "bring main up to the last commit of units"

[ -z "$(git rev-list --merges main)" ] &&
	pass "main has no merge commit" ||
	fail "main has a merge commit; a fast-forward only moves the branch"

[ "$(git symbolic-ref --quiet HEAD)" = refs/heads/main ] &&
	pass "you are on main" ||
	fail "switch back to main"

verdict
