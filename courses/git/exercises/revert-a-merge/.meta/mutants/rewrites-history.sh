set -euo pipefail

merge=$(git log --merges -1 --format=%H)
git rebase --quiet --onto "$merge^1" "$merge"
