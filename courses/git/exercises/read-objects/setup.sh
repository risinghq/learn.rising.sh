set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

mkdir -p src data
printf '# Peaks\n\nFinds the peaks in a spectrum.\n' >readme.md
printf 'energy,counts\n1.00,12\n1.05,40\n1.10,13\n' >data/peaks.csv
git add readme.md data
commit -m "Add the readme and the data"

printf 'import numpy as np\n\n\ndef peak(x, y):\n    return x[np.argmax(y)]\n' >src/fit.py
git add src
commit -m "Find the highest peak"

printf '1=\n2=\n3=\n' >answers.txt
