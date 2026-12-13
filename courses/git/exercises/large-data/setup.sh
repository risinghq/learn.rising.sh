set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'import numpy as np\n\ndata = np.fromfile("data/raw.bin")\n' >analysis.py
git add analysis.py
commit -m "Add the analysis"

mkdir data
"$(python_cmd)" -c '
import random, sys
random.seed(7)
sys.stdout.buffer.write(random.randbytes(3 * 1024 * 1024))
' >data/raw.bin
"$(python_cmd)" -c 'import sys; sys.stdout.buffer.write(b"\x7fELF" + bytes(200 * 1024))' >a.out
git add data/raw.bin a.out
commit -m "Add the detector data and the binary"

printf 'import numpy as np\n\ndata = np.fromfile("data/raw.bin")\nprint(data.mean())\n' >analysis.py
commit -am "Print the mean"

printf 'The mean is consistent with zero.\n' >conclusions.md
git add conclusions.md
commit -m "Add the conclusions"
