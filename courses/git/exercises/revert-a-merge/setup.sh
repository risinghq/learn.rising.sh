set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'ENERGY_UNIT = "GeV"\n' >units.py
printf 'from units import ENERGY_UNIT\n\nprint(f"mass: 125.1 {ENERGY_UNIT}")\n' >report.py
git add units.py report.py
commit -m "Report the mass in GeV"

git switch --quiet -c new-units
printf 'ENERGY_UNIT = "TeV"\n' >units.py
git add units.py
commit -m "Switch the energy unit to TeV"
printf 'from units import ENERGY_UNIT\n\nprint(f"mass: 0.1251 {ENERGY_UNIT}")\n' >report.py
git add report.py
commit -m "Convert the reported mass"

git switch --quiet main
printf '# Higgs mass fit\n' >README.md
git add README.md
commit -m "Add a README"

git merge --quiet --no-ff --no-commit new-units
commit -m "Merge branch 'new-units'"
git branch --quiet -D new-units

printf 'channel,events\ngamma gamma,412\nZZ,57\n' >channels.csv
git add channels.csv
commit -m "Add the event count per channel"
