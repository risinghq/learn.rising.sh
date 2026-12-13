set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

# An annotated tag carries a date, so it gets the clock of its commit.
release() {
	GIT_COMMITTER_DATE="@$BOOTCAMP_CLOCK +0000" \
		git tag --no-sign -a "$1" -m "Release $1"
}

printf 'def fit(x, y):\n    return np.polyfit(x, y, 1)\n' >fit.py
git add fit.py
commit -m "Add the fit"
release v1.0
printf 'SCALE = "log"\n' >plot.py
git add plot.py
commit -m "Use a log scale"
printf 'PEAKS = 2\n' >>fit.py
git add fit.py
commit -m "Fit two peaks"
made=$(git rev-parse --short=7 HEAD)
printf 'ERRORS = True\n' >>plot.py
git add plot.py
commit -m "Fix the error bars"
release v1.1
printf 'VERSION = 2\n' >>fit.py
git add fit.py
commit -m "Start version 2"

mkdir results
printf '# made by fit.py at %s\npeak,energy\n1,1.05\n2,2.31\n' "$made" >results/table.csv
printf '1=\n2=\n3=\n' >answers.txt
