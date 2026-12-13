set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf '# Peak fit\n\nFits a Gaussian to the peak in a spectrum.\n' >readme.md
cat >fit.py <<'EOF'
import numpy as np
from scipy.optimize import curve_fit


def gaussian(x, a, mu, sigma):
    return a * np.exp(-((x - mu) ** 2) / (2 * sigma**2))


def fit(x, y):
    guess = (y.max(), x[y.argmax()], 1.0)
    params, _ = curve_fit(gaussian, x, y, p0=guess)
    return params
EOF
git add readme.md fit.py
commit -m "Fit the peak with a Gaussian"

# Three changes in three states: one staged and wanted, one staged by mistake,
# and one experiment left in the working tree.
cat >>readme.md <<'EOF'

Run it with `python fit.py spectrum.csv`.
EOF
git add readme.md
printf 'ask about the background subtraction\n' >notes.txt
git add notes.txt
sed -i.bak 's|x\[y.argmax()\], 1.0|x[y.argmax()], 0.01|' fit.py
rm fit.py.bak
