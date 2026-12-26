set -euo pipefail

git switch --quiet tuning
git merge main || true
printf 'dt = 0.005  # s\nsteps = 2000  # one run\n' >settings.py
git add settings.py
git commit --quiet --no-edit
