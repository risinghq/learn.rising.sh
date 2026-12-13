set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'g = 9.81\n' >model.py
git add model.py
commit -m "Start the model"
printf 'def step(x, v, dt):\n    return x + v * dt\n' >solver.py
git add solver.py
commit -m "Add the solver"
printf 'def correct(x, drift):\n    return x - drift\n' >drift.py
git add drift.py
commit -m "Add a drift correction"
