set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

[ "$(git symbolic-ref --quiet HEAD)" = refs/heads/feature ] &&
	pass "this folder is still on feature" ||
	fail "this folder must stay on feature"

[ "$(git diff --name-only)" = model.py ] &&
	pass "your edit to model.py is still uncommitted" ||
	fail "model.py must still hold your uncommitted edit, and nothing else may be modified"

[ "$(git rev-list --count feature)" = 1 ] &&
	pass "feature has no new commit" ||
	fail "do not commit your half-done work on feature"

[ -z "$(git stash list)" ] &&
	pass "the stash is empty" ||
	fail "do not stash: use a second working tree"

main=$(git rev-parse --verify --quiet refs/heads/main)
hotfix=$(git rev-parse --verify --quiet refs/heads/hotfix)

[ -n "$hotfix" ] && [ "$(git rev-parse "$hotfix~1" 2>/dev/null)" = "$main" ] &&
	pass "hotfix is one commit on top of main" ||
	fail "create hotfix at main and add exactly one commit"

[ "$(show refs/heads/hotfix constants.py)" = "G = 9.81" ] &&
	pass "the hotfix commit sets G = 9.81" ||
	fail "constants.py on hotfix must hold G = 9.81"

git worktree list --porcelain | command grep -qx 'branch refs/heads/hotfix' &&
	pass "a working tree has hotfix checked out" ||
	fail "check out hotfix in a linked working tree with git worktree add"

verdict
