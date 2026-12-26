set -euo pipefail

git stash push --quiet
git switch --quiet main
printf 'KEV = 1.602e-16  # J\n' >units.py
git add .
git commit --quiet -m "Fix the value of a keV"
git switch --quiet background
git stash pop --quiet
