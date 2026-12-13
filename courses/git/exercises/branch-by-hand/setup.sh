set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'import numpy as np\n' >analysis.py
git add analysis.py
commit -m "Start the analysis"
printf 'import matplotlib.pyplot as plt\n' >figures.py
git add figures.py
commit -m "Add the figure script"
printf 'x = np.linspace(0, 1, 100)\n' >>analysis.py
git add analysis.py
commit -m "Sample the grid"
