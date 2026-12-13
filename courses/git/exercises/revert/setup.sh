set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'METHOD = "rk4"\n' >integrator.py
git add integrator.py
commit -m "Add the integrator"
printf 'METHOD = "euler"\n' >integrator.py
git add integrator.py
commit -m "Change the integrator to Euler"
printf 'import matplotlib.pyplot as plt\n' >plot.py
git add plot.py
commit -m "Add the plot"
