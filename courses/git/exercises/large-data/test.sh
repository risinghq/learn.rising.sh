set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

# Every blob any ref reaches, with its size. --all covers refs/original/ too,
# which git filter-branch leaves behind.
largest=$(git rev-list --objects --all |
	git cat-file --batch-check='%(objecttype) %(objectsize) %(rest)' |
	awk '$1 == "blob" && $2 > 100000 { print $3 }' | sort -u)
if [ -z "$largest" ]; then
	pass "no ref reaches a file over 100 KB"
else
	fail "these large files are still in the history: $(echo "$largest" | tr '\n' ' ')"
fi

[ -z "$(git log --all --format=%H -- data/raw.bin a.out)" ] &&
	pass "no commit has data/raw.bin or a.out" ||
	fail "some commit still has data/raw.bin or a.out (look in refs/original/)"

[ "$(show main analysis.py | tail -n 1)" = "print(data.mean())" ] &&
	pass "analysis.py keeps its last version" ||
	fail "analysis.py must keep the line print(data.mean())"

git cat-file -e main:conclusions.md 2>/dev/null &&
	pass "conclusions.md is still on main" ||
	fail "conclusions.md must stay on main"

if git cat-file -e main:.gitignore 2>/dev/null; then
	ignored=$(git show main:.gitignore)
	for path in data/raw.bin a.out; do
		# check-ignore reads the working tree, so test the committed file in
		# a scratch repository.
		scratch=$(mktemp -d)
		git init --quiet "$scratch"
		printf '%s\n' "$ignored" >"$scratch/.gitignore"
		git -C "$scratch" check-ignore --quiet --no-index "$path" &&
			pass ".gitignore ignores $path" ||
			fail ".gitignore must ignore $path"
		rm -rf "$scratch"
	done
else
	fail "main needs a .gitignore so this does not happen again"
fi

verdict
