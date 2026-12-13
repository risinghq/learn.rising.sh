set -euo pipefail

git merge codata-2018 || true
git add constants.py
git commit --no-edit
