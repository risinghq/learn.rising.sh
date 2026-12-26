set -euo pipefail

git stash push --quiet -u -m "half done: exponential background"
git switch --quiet main
printf 'KEV = 1.602e-16  # J\n' >units.py
git commit --quiet -am "Fix the value of a keV"
git switch --quiet background
git stash pop --quiet
