set -euo pipefail

git rebase --quiet --onto HEAD~2 HEAD~1
