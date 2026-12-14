set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'G = 9.18\n' >constants.py
printf 'from constants import G\n\ndef fall(t):\n    return G * t\n' >model.py
git add constants.py model.py
commit -m "Add the falling-body model"

git switch --quiet -c feature
printf 'from constants import G\n\ndef fall(t):\n    return G * t * t / 2\n' >model.py
