set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

if ! git rev-parse --verify --quiet refs/heads/main >/dev/null; then
	fail "main does not point to a commit yet"
	verdict
fi
pass "main points to $(git rev-parse --short main)"

[ "$(show main hello.txt)" = "hello world" ] &&
	pass "hello.txt says 'hello world'" ||
	fail "hello.txt must contain the line 'hello world'"

[ "$(git cat-file -t main:data 2>/dev/null)" = tree ] &&
	pass "data is a tree inside the root tree" ||
	fail "data/ must be a subtree"

[ "$(show main data/position.csv)" = "$(printf 't,x\n0,0\n1,4.9')" ] &&
	pass "data/position.csv has the three lines" ||
	fail "data/position.csv must have the lines t,x / 0,0 / 1,4.9"

[ "$(git log -1 --format=%s main)" = "First commit without porcelain" ] &&
	pass "the message is right" ||
	fail "the message must be 'First commit without porcelain'"

[ -z "$(git log -1 --format=%P main)" ] &&
	pass "it is a root commit, with no parents" ||
	fail "the commit must have no parents"

# git commit leaves "commit (initial): ..." in the branch reflog. update-ref
# leaves whatever -m says, empty by default.
if git reflog show --format=%gs refs/heads/main | command grep -q '^commit'; then
	fail "the reflog shows that you used git commit; use plumbing only"
else
	pass "the reflog shows no git commit"
fi

verdict
