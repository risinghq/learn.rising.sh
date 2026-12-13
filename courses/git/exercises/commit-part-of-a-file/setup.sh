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


def fwhm(sigma):
    return 2.0 * sigma


def background(x, y, edge=10):
    left = y[:edge].mean()
    right = y[-edge:].mean()
    return np.linspace(left, right, len(x))


def subtract(x, y):
    return y - background(x, y)


def area(x, y):
    step = x[1] - x[0]
    return y.sum() * step
EOF
git add spectrum.py
commit -m "Load a spectrum and measure its peak"

# Two changes far apart in one file: a fix, and a print left from debugging.
sed -i.bak 's|return 2.0 \* sigma|return 2.355 * sigma|' spectrum.py
sed -i.bak 's|^    step = x\[1\] - x\[0\]$|&\
    print("area step", step)|' spectrum.py
rm spectrum.py.bak
