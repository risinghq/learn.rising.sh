set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'def peak(x, y):\n    return x[y.argmax()]\n' >spectrum.py
git add spectrum.py
commit -m "Add spectrum.py"
printf 'def peak(x, y):\n    return x[y.argmin()]\n' >spectrum.py
git add spectrum.py
commit -m "Refactor spectrum.py"
printf '# Spectrum\n' >readme.md
git add readme.md
commit -m "Add the readme"
printf 'from spectrum import peak\n' >test_spectrum.py
git add test_spectrum.py
commit -m "Add the tests"
