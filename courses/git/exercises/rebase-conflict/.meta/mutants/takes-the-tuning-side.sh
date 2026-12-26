set -euo pipefail

git switch --quiet tuning
git rebase -X theirs main
