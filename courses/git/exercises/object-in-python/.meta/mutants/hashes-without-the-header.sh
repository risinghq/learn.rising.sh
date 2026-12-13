set -euo pipefail

cat >blob.py <<'PY'
import hashlib
import sys
import zlib
from pathlib import Path


def main(path):
    data = Path(path).read_bytes()
    digest = hashlib.sha1(data).hexdigest()
    target = Path(".git/objects") / digest[:2] / digest[2:]
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        target.write_bytes(zlib.compress(data))
    print(digest)


if __name__ == "__main__":
    main(sys.argv[1])
PY
