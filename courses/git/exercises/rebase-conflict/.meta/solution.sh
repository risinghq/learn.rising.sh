set -euo pipefail
export GIT_EDITOR=true

git switch --quiet tuning
git rebase main || true
printf 'dt = 0.005  # s\nsteps = 1000  # one run\n' >settings.py
git add settings.py
git rebase --continue || true
printf 'dt = 0.005  # s\nsteps = 2000  # one run\n' >settings.py
git add settings.py
git rebase --continue
