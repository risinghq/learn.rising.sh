set -euo pipefail

git add .
git commit --quiet -m "wip"
git switch --quiet main
printf 'KEV = 1.602e-16  # J\n' >units.py
git commit --quiet -am "Fix the value of a keV"
git switch --quiet background
