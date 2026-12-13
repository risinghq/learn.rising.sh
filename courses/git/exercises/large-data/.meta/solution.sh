set -euo pipefail

git filter-branch -f --index-filter \
	'git rm --cached --quiet --ignore-unmatch data/raw.bin a.out' main >/dev/null 2>&1
rm -rf .git/refs/original
git reflog expire --expire=now --all
git gc --quiet --prune=now
printf 'data/\na.out\n' >.gitignore
git add .gitignore
git commit --quiet -m "Ignore the data and the binary"
