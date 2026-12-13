set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'import numpy as np\n\nE = np.linspace(100, 150, 501)\n' >analysis.py
git add analysis.py
commit -m "Add the base analysis"

git switch --quiet -c experiment
printf 'estimated mass: 124.0 GeV\n' >result.txt
git add result.txt
commit -m "First fit"
printf 'estimated mass: 125.1 GeV\nsigma: 0.2 GeV\n' >result.txt
git add result.txt
commit -m "Fit with the corrected background"

git switch --quiet main
printf 'scale factor: 1.0021\n' >calibration.txt
git add calibration.txt
commit -m "Fine calibration"

# The two mistakes the participant undoes.
git branch --quiet -D experiment
git reset --quiet --hard HEAD~1
