set -euo pipefail

cat >blob.py <<'PY'
"""Stores FILE as a git blob and prints its hash. Usage: python3 blob.py FILE"""

import hashlib
import sys
import zlib
from pathlib import Path


def main(path):
    data = Path(path).read_bytes()
    obj = b"blob " + str(len(data)).encode() + b"\0" + data
    digest = hashlib.sha1(obj).hexdigest()
    target = Path(".git/objects") / digest[:2] / digest[2:]
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        target.write_bytes(zlib.compress(obj))
    print(digest)


if __name__ == "__main__":
    main(sys.argv[1])
PY
