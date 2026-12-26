set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

drift() {
	printf 'def correct(x, t, rate):\n    return x %s rate * t\n%s' "$1" "${2:-}" >drift.py
}

drift +
git add drift.py
commit -m "Correct the detector drift"
printf '# Drift\n\nThe code behind the paper.\n' >readme.md
git add readme.md
commit -m "Add the readme"
GIT_COMMITTER_DATE="@$COURSE_CLOCK +0000" git tag -a submitted -m "Sent to the journal"
git branch paper

printf 'def plot(x):\n    raise NotImplementedError\n' >plot.py
git add plot.py
commit -m "Start a new plot"
drift -
commit -am "Fix the sign of the drift"
drift - $'\n\ndef fit_rate(x, t):\n    raise NotImplementedError\n'
commit -am "Start to fit the rate"
