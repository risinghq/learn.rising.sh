set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

figures=2aaa0edd10866e3bd1195f26d01a75a590502ea3
head=cae1556f2befe6cc22a5f6edaf43bff422bfb0f1

[ "$(git cat-file -t refs/tags/paper-2026 2>/dev/null)" = tag ] &&
	pass "paper-2026 is an annotated tag" ||
	fail "create paper-2026 as an annotated tag, with -a and a message"

[ "$(git rev-parse --verify --quiet 'refs/tags/paper-2026^{commit}')" = "$figures" ] &&
	pass "paper-2026 points at 'Figures for the submitted paper'" ||
	fail "tag the commit 'Figures for the submitted paper', not the last one"

# A lightweight tag reports its commit's message as its contents.
[ "$(git cat-file -t refs/tags/paper-2026 2>/dev/null)" = tag ] &&
	[ -n "$(git tag -l --format='%(contents)' paper-2026 | tr -d '[:space:]')" ] &&
	pass "the tag has a message" ||
	fail "give the tag a message that says what it marks"

[ "$(git rev-parse --verify --quiet refs/heads/main)" = "$head" ] &&
	pass "main has not moved" ||
	fail "a tag does not need a new commit; leave main where it was"

verdict
