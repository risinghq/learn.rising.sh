set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'import numpy as np\n\nt = np.linspace(0, 10, 200)\n' >simulate.py
git add simulate.py
commit -m "Sample the time grid"

git switch --quiet -c plot
printf 'import matplotlib.pyplot as plt\n' >plot.py
git add plot.py
commit -m "Add the plot script"
printf 'plt.savefig("orbit.png")\n' >>plot.py
git add plot.py
commit -m "Save the orbit figure"

git switch --quiet main
printf 'dt = t[1] - t[0]\n' >>simulate.py
git add simulate.py
commit -m "Compute the time step"
