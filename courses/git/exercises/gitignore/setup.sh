set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

mkdir -p data results __pycache__
printf 'energy,counts\n1.00,12\n1.05,40\n1.10,13\n' >data/raw.csv
printf 'import numpy as np\n\nx, y = np.loadtxt("data/raw.csv", delimiter=",", skiprows=1).T\n' >fit.py
printf 'not a real image\n' >results/fit.png
printf 'not real bytecode\n' >__pycache__/fit.cpython-312.pyc
# `git add .` took the generated files along with the code.
git add fit.py results __pycache__
commit -m "Fit the peak"

printf 'not a real program\n' >a.out
