set -euo pipefail

git reset --soft HEAD~2
git commit --quiet -m "Add damping"
