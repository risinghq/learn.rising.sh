set -euo pipefail

git switch --quiet paper
git cherry-pick paper..main
