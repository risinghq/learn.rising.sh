set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

count=$(git rev-list --count main 2>/dev/null)
if [ "${count:-0}" != 2 ]; then
	fail "main must have exactly 1 new commit on top of 'Fit the peak' (has $((${count:-1} - 1)))"
	verdict
fi
pass "main has 1 new commit"

[ -n "$(show main .gitignore)" ] &&
	pass "the commit adds a .gitignore" ||
	fail "commit a .gitignore at the top of the repository"

for path in results/fit.png __pycache__/fit.cpython-312.pyc a.out data/raw.csv; do
	if [ ! -f "$path" ]; then
		fail "$path must still be on your disk"
	elif git cat-file -e "main:$path" 2>/dev/null; then
		fail "$path must not be in the last commit"
	elif ! git check-ignore -q "$path"; then
		fail "git must ignore $path"
	else
		pass "$path is on disk and ignored"
	fi
done

git cat-file -e main:fit.py 2>/dev/null &&
	pass "fit.py is still in the repository" ||
	fail "fit.py must stay in the repository"

[ -z "$(git status --porcelain)" ] &&
	pass "git status shows nothing to commit" ||
	fail "git status must show nothing to commit"

verdict
