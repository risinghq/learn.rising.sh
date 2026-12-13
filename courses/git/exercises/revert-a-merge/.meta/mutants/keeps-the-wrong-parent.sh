set -euo pipefail

git revert --no-edit -m 2 "$(git log --merges -1 --format=%H)"
