set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'KEV = 1.602e-19  # J\n' >units.py
printf 'def background(E, a, b):\n    return a + b * E\n' >fit.py
git add .
commit -m "Fit a linear background"
git branch background

printf 'def background(E, a, b):\n    """A straight line."""\n    return a + b * E\n' >fit.py
commit -am "Describe the background"

git switch --quiet background
printf 'from tail import tail\n\n\ndef background(E, a, b, tau):\n    return a + tail(E, b, tau)\n' >fit.py
printf 'def tail(E, b, tau):\n    ...  # exponential, not written yet\n' >tail.py
