set -euo pipefail

git rm --quiet --cached data/raw.bin a.out
printf 'data/\na.out\n' >.gitignore
git add .gitignore
git commit --quiet -m "Ignore the data and the binary"
