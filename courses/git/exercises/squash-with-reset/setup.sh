set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'def force(x, k):\n    return -k * x\n' >oscillator.py
git add oscillator.py
commit -m "Add the oscillator"
printf '\n\ndef damping(v, gama):\n    return -gama * v\n' >>oscillator.py
git add oscillator.py
commit -m "Add damping"
printf 'def force(x, k):\n    return -k * x\n\n\ndef damping(v, gamma):\n    return -gama * v\n' >oscillator.py
git add oscillator.py
commit -m "Fix a typo in damping"
printf 'def force(x, k):\n    return -k * x\n\n\ndef damping(v, gamma):\n    return -gamma * v\n' >oscillator.py
git add oscillator.py
commit -m "Fix another typo in damping"
