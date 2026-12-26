set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

# The two branches and the unfinished files, as setup.sh leaves them.
old_main=e7ead324e1c4b0a9f917c53a5c9064e854a313e0
background=b2193225372942e961f2178831bf8f56577d518b
fit_py=f21d6292ded30b5b5dda3aa267c7728000acfbe9
tail_py=01ba1875a4c0b23f4ec1e0b9454e5e902c3b7a48

[ "$(git rev-parse main~1 2>/dev/null)" = "$old_main" ] &&
	pass "main has one new commit" ||
	fail "main must have one new commit on top of 'Describe the background'"

[ "$(git diff --name-only "$old_main" main)" = "units.py" ] &&
	pass "the fix changes only units.py" ||
	fail "main must differ from before only in units.py (it differs in: $(git diff --name-only "$old_main" main | tr '\n' ' '))"

show main units.py | command grep -q '^KEV = 1\.602e-16' &&
	pass "KEV is 1.602e-16 on main" ||
	fail "units.py on main must say KEV = 1.602e-16"

[ "$(git symbolic-ref --short HEAD 2>/dev/null)" = "background" ] &&
	[ "$(git rev-parse background)" = "$background" ] &&
	pass "you are on background, with no new commit" ||
	fail "end on the branch background, without a new commit there"

[ "$(git hash-object fit.py 2>/dev/null)" = "$fit_py" ] &&
	[ "$(git hash-object tail.py 2>/dev/null)" = "$tail_py" ] &&
	pass "fit.py and tail.py are as you left them" ||
	fail "fit.py and tail.py must hold your unfinished work"

git ls-files --error-unmatch tail.py >/dev/null 2>&1 &&
	fail "tail.py must be untracked, as it was" ||
	pass "tail.py is untracked"

[ -z "$(git stash list)" ] &&
	pass "the stash list is empty" ||
	fail "the stash list still has an entry; drop it once your work is back"

verdict
