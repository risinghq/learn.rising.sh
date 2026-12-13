set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'dt = 0.1\nsteps = 100\n' >simulate.py
git add simulate.py
commit -m "Run 100 steps"
printf 'Run: python simulate.py\n' >readme.md
git add readme.md
commit -m "Explain how to run it"

git switch --quiet --detach
printf 'dt = 0.01\nsteps = 1000\n' >simulate.py
git add simulate.py
commit -m "Try a smaller time step"
