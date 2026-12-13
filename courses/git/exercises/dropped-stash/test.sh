set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

linear=5f736175052727676c4424f8da3f20e4d6410fce
exponential=88df2e1aabcb355aaeeeffa0510fb47715885adf

[ "$(git rev-parse --verify --quiet 'main^')" = "$linear" ] &&
	pass "main adds one commit on top of 'Fit a linear background'" ||
	fail "main must add one commit on top of 'Fit a linear background'"

[ "$(git rev-list --no-walk --count --merges main)" = 0 ] &&
	pass "the new commit has one parent" ||
	fail "the new commit is a stash commit with two parents; commit its changes instead"

[ "$(git rev-parse --verify --quiet main:fit.py)" = "$exponential" ] &&
	pass "fit.py on main has the exponential tail background" ||
	fail "fit.py on main must hold the background from the stash 'exponential tail background'"

verdict
