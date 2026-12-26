set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

# main and the tagged commit, as setup.sh leaves them.
main=9e1687300e34ffaf715889146ff00d58e6cf72e1
submitted=1011a4db849bd281b48fe63bc4c087c8275cd4f8

[ "$(git rev-parse main)" = "$main" ] &&
	[ "$(git rev-parse 'submitted^{commit}' 2>/dev/null)" = "$submitted" ] &&
	pass "main and submitted have not moved" ||
	fail "main and the tag submitted must stay where they were"

[ "$(git rev-parse paper~1 2>/dev/null)" = "$submitted" ] &&
	[ "$(git log -1 --format=%s paper)" = "Fix the sign of the drift" ] &&
	pass "paper has the fix as one commit on top of submitted" ||
	fail "paper must have one commit, 'Fix the sign of the drift', on top of submitted"

[ "$(git diff --name-only "$submitted" paper)" = "drift.py" ] &&
	pass "only drift.py changed on paper" ||
	fail "paper must differ from submitted only in drift.py (it differs in: $(git diff --name-only "$submitted" paper | tr '\n' ' '))"

[ "$(git rev-parse paper:drift.py 2>/dev/null)" = "$(git rev-parse "$main~1:drift.py")" ] &&
	pass "drift.py has the fix and nothing else" ||
	fail "drift.py on paper must be as 'Fix the sign of the drift' left it"

verdict
