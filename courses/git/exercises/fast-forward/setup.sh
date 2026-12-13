set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'g = 9.81\n' >constants.py
git add constants.py
commit -m "Add gravity"
printf 'def fall(t):\n    return g * t**2 / 2\n' >motion.py
git add motion.py
commit -m "Add free fall"

git switch --quiet -c units
printf '# metres per second squared\n' >>constants.py
git add constants.py
commit -m "Write the unit of g"
printf '# seconds in, metres out\n' >>motion.py
git add motion.py
commit -m "Write the units of fall"
git switch --quiet main
