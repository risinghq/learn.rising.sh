set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'import numpy as np\n\nE = np.linspace(100, 150, 501)\n' >analysis.py
git add analysis.py
commit -m "Add the energy grid"
printf 'def background(E, a, b):\n    return a + b * E\n' >fit.py
git add fit.py
commit -m "Fit a linear background"

printf 'def background(E, a, b, c, d):\n    return a + b * E + c * E**2 + d * E**3\n' >fit.py
git stash push --quiet -m "try a cubic background"
printf 'import numpy as np\n\n\ndef background(E, a, b, tau):\n    return a + b * np.exp(-E / tau)\n' >fit.py
git stash push --quiet -m "exponential tail background"

git stash clear
