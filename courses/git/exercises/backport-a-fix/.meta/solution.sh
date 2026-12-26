set -euo pipefail

git switch --quiet paper
git cherry-pick -x main~1
