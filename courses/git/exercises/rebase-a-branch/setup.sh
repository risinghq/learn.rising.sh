set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'import numpy as np\n\nsignal = np.sin(np.linspace(0, 6.28, 100))\n' >signal.py
git add signal.py
commit -m "Generate the signal"

git switch --quiet -c noise
printf 'rng = np.random.default_rng(0)\n' >noise.py
git add noise.py
commit -m "Seed the noise"
printf 'noise = rng.normal(0, 0.1, 100)\n' >>noise.py
git add noise.py
commit -m "Draw Gaussian noise"

git switch --quiet main
printf 'Signal and noise for the filter tests.\n' >readme.md
git add readme.md
commit -m "Add the readme"
git switch --quiet noise
