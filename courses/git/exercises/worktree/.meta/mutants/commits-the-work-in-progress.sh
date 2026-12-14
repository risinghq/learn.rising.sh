set -euo pipefail

git commit --quiet -am "Work in progress"
git worktree add --quiet -b hotfix ../hotfix main
cd ../hotfix
printf 'G = 9.81\n' >constants.py
git add constants.py
git commit --quiet -m "Fix the value of G"
