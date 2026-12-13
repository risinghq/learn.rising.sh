set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

cat >spectrum.py <<'EOF'
import numpy as np


def load(path):
    data = np.loadtxt(path, delimiter=",")
    return data[:, 0], data[:, 1]
EOF
git add spectrum.py
commit -m "Add the spectrum loader"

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
cat >plot.py <<'EOF'
import matplotlib.pyplot as plt


def plot(x, y):
    plt.plot(x, y)
    plt.xlabel("x")
    plt.ylabel("y")
    plt.savefig("spectrum.png")
EOF
git add fit.py plot.py
commit -m "Add a Gaussian fit and a plot"

cat >>spectrum.py <<'EOF'


def subtract_background(x, y, edge=10):
    left, right = y[:edge].mean(), y[-edge:].mean()
    return y - np.linspace(left, right, len(x))
EOF
git add spectrum.py
commit -m "Subtract a linear background"

sed -i.bak 's|"x"|"Energy (eV)"|; s|"y"|"Counts"|' plot.py
rm plot.py.bak
git add plot.py
commit -m "Tidy up the plot labels"

cat >>spectrum.py <<'EOF'


def fwhm(sigma):
    return 2.355 * sigma
EOF
git add spectrum.py
commit -m "Use the right factor for the FWHM"

sed -i.bak 's|x\[y.argmax()\], 1.0|x[y.argmax()], (x[-1] - x[0]) / 10|' fit.py
rm fit.py.bak
git add fit.py
commit -m "Guess the starting width from the data"

cat >>fit.py <<'EOF'


def save(params, path):
    with open(path, "w") as out:
        out.write("amplitude,centre,sigma\n")
        out.write(",".join(str(p) for p in params) + "\n")
EOF
git add fit.py
commit -m "Write the fit results to a file"

printf '# Peak fit\n\nFits a Gaussian to the peak in a spectrum.\n' >readme.md
git add readme.md
commit -m "Add a readme"

printf '1=\n2=\n3=\n' >answers.txt
