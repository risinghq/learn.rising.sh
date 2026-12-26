set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
mkdir "$1"
cd "$1"

new_repo you
cd you
printf '# Spectrum\n\nAnalysis of the calibration run.\n' >readme.md
git add readme.md
commit -m "Add the readme"

git clone --quiet --bare . ../server.git
git --git-dir=../server.git remote remove origin

git switch --quiet -c plot
cat >plot.py <<'PY'
import matplotlib.pyplot as plt


def plot(x, y):
    plt.step(x, y, where="mid")
PY
git add plot.py
commit -m "Plot the spectrum"
git switch --quiet main

cd ..
git clone --quiet server.git grace
cd grace
export GIT_AUTHOR_NAME="Grace Hopper" GIT_AUTHOR_EMAIL="grace@example.org"
export GIT_COMMITTER_NAME="Grace Hopper" GIT_COMMITTER_EMAIL="grace@example.org"
printf 'gain = 0.512  # keV per channel\n' >calibration.toml
git add calibration.toml
commit -m "Add the detector calibration"
git push --quiet origin main

cd ..
rm -rf grace
