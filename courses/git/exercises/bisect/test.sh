set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

python=$(python_cmd)

if git bisect log >/dev/null 2>&1; then
	fail "you are still in the middle of a bisect; finish with git bisect reset"
fi

answer=$(head -n 1 answer.txt 2>/dev/null | tr -d '[:space:]')
if [ -z "$answer" ]; then
	fail "write the hash of the first bad commit in answer.txt"
	verdict
fi
commit=$(git rev-parse --verify --quiet "$answer^{commit}")
if [ -z "$commit" ]; then
	fail "'$answer' is not a commit in this repository"
	verdict
fi

runs() {
	git show "$1:simulate.py" | "$python" - >/dev/null
}

# Exactly one commit turns the test from passing to failing, so a failing
# commit with a passing parent is the answer.
if runs "$commit"; then
	fail "at $answer the simulation still conserves energy"
elif ! runs "$commit^"; then
	fail "at $answer the simulation fails, but it already failed at its parent"
else
	pass "$answer is the first bad commit"
fi

verdict
