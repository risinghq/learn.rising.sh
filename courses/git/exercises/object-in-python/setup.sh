set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cat >"$1/blob.py" <<'EOF'
"""Stores FILE as a git blob and prints its hash. Usage: python3 blob.py FILE"""

import hashlib
import sys
import zlib
from pathlib import Path


def main(path):
    data = Path(path).read_bytes()
    # Your code: header, hash, compression and the write to .git/objects.


if __name__ == "__main__":
    main(sys.argv[1])
EOF
