set -euo pipefail

git revert --no-edit -m 1 "$(git log --merges -1 --format=%H)"
