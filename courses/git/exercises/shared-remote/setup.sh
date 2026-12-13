set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
mkdir "$1"
cd "$1"
top=$(pwd)

# server.git stands in for GitHub. Grace's clone pushes to it after yours was
# made, so your remote-tracking branches are out of date until you fetch.
git init --quiet --bare --initial-branch=main server.git
git clone --quiet server.git you 2>/dev/null
cd you

printf '# Spectrum\n\nAnalysis of the calibration run.\n' >readme.md
git add readme.md
commit -m "Add the readme"
cat >load.py <<'EOF'
import numpy as np


def load(path):
    return np.loadtxt(path, unpack=True)
EOF
git add load.py
commit -m "Add the spectrum loader"
git push --quiet origin main

git switch --quiet -c fit
cat >fit.py <<'EOF'
from scipy.optimize import curve_fit
import numpy as np


def gaussian(x, a, mu, sigma):
    return a * np.exp(-((x - mu) ** 2) / (2 * sigma**2))


def fit_peak(x, y):
    params, _ = curve_fit(gaussian, x, y, p0=[y.max(), x[y.argmax()], 1.0])
    return params
EOF
git add fit.py
commit -m "Fit a Gaussian to the peak"
git push --quiet -u origin fit 2>/dev/null

git switch --quiet main
cat >plot.py <<'EOF'
import matplotlib.pyplot as plt


def plot(x, y):
    plt.step(x, y, where="mid")
    plt.xlabel("channel")
    plt.ylabel("counts")
EOF
git add plot.py
commit -m "Plot the spectrum"

cd "$top"
git clone --quiet server.git grace
cd grace
export GIT_AUTHOR_NAME="Grace Hopper" GIT_AUTHOR_EMAIL="grace@example.org"
export GIT_COMMITTER_NAME="Grace Hopper" GIT_COMMITTER_EMAIL="grace@example.org"
printf 'gain = 0.512  # keV per channel\noffset = -1.3  # keV\n' >calibration.toml
git add calibration.toml
commit -m "Add the detector calibration"
git push --quiet origin main

git switch --quiet fit
cat >fit.py <<'EOF'
from scipy.optimize import curve_fit
import numpy as np


def gaussian(x, a, mu, sigma):
    return a * np.exp(-((x - mu) ** 2) / (2 * sigma**2))


def fit_peak(x, y):
    params, cov = curve_fit(gaussian, x, y, p0=[y.max(), x[y.argmax()], 1.0])
    return params, np.sqrt(np.diag(cov))
EOF
commit -am "Return the errors of the fit"
git push --quiet origin fit

cd "$top"
rm -rf grace
