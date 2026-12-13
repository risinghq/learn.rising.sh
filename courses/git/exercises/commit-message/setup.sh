set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

cat >spectrum.py <<'EOF'
import numpy as np

STEP = 0.05


def load(path):
    data = np.loadtxt(path, delimiter=",")
    return data[:, 0], data[:, 1]


def normalise(x, y):
    return y / (y.sum() * STEP)
EOF
git add spectrum.py
commit -m "Normalise each spectrum to unit area"

sed -i.bak 's|y.sum() \* STEP|y.sum() * (x[1] - x[0])|' spectrum.py
rm spectrum.py.bak
git add spectrum.py
commit -m "wip"
