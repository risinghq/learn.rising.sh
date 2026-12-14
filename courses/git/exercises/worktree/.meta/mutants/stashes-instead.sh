set -euo pipefail

git stash --quiet
git switch --quiet -c hotfix main
printf 'G = 9.81\n' >constants.py
git add constants.py
git commit --quiet -m "Fix the value of G"
git switch --quiet feature
git stash pop --quiet
