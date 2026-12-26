set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'dt = 0.01\nsteps = 1000\n' >settings.py
printf 'from settings import dt, steps\n\nprint(dt * steps)\n' >run.py
git add .
commit -m "Add the simulation settings"

git switch --quiet -c tuning
printf 'dt = 0.005\nsteps = 1000\n' >settings.py
commit -am "Halve the time step"
printf 'dt = 0.005\nsteps = 2000\n' >settings.py
commit -am "Double the number of steps"
printf 'def energy(x, v):\n    return (x**2 + v**2) / 2\n' >energy.py
git add energy.py
commit -m "Compute the energy"

git switch --quiet main
printf 'dt = 0.01  # s\nsteps = 1000  # one run\n' >settings.py
commit -am "Write the units beside the settings"
git switch --quiet tuning
