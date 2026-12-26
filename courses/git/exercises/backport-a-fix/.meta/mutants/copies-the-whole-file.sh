set -euo pipefail

git switch --quiet paper
git restore --source=main drift.py
git commit --quiet -am "Fix the sign of the drift"
