set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

tests=83104032ebb87a2ebd6460ca8654f27d7729ac51
tree=2aa82a6c34e08bed10ea60893ceb3925ab948a22

[ "$(git rev-parse --verify --quiet 'main^')" = "$tests" ] &&
	pass "main keeps its history and adds one commit" ||
	fail "add one commit on top of 'Add the tests'"

[ "$(git rev-parse --verify --quiet 'main^{tree}')" = "$tree" ] &&
	pass "the new commit holds spectrum.py from before the refactor" ||
	fail "the new commit must hold spectrum.py as it was before 'Refactor spectrum.py', and the other files as they are"

[ -z "$(git status --porcelain --untracked-files=no)" ] &&
	pass "nothing is left uncommitted" ||
	fail "commit the restored file"

verdict
