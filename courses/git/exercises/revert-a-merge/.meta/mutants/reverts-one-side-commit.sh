set -euo pipefail

git revert --no-edit "$(git log --merges -1 --format=%H)^2"
