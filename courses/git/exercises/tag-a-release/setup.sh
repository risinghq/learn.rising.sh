set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'def model(x, a, b):\n    return a * x + b\n' >fit.py
git add fit.py
commit -m "Fit the model"
printf 'import matplotlib.pyplot as plt\n' >figures.py
git add figures.py
commit -m "Figures for the submitted paper"
printf '# Referee 2 asks for error bars.\n' >>figures.py
git add figures.py
commit -m "Start the referee changes"
