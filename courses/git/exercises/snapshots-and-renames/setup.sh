set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

mkdir -p backup
printf 'G = 6.674e-11\nC = 299792458\n' >constants.py
cp constants.py backup/constants.py
printf 'check the value of G\n' >notes.txt
git add constants.py backup notes.txt
commit -m "Add the constants and a backup"

git mv notes.txt notes.md
commit -m "Rename the notes"

printf '1=\n2=\n3=\n' >answers.txt
