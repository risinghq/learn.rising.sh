set -euo pipefail

git reset --soft HEAD~3
git commit --quiet -m "Add damping"
