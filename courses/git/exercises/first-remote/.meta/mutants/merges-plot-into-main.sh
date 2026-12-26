set -euo pipefail

cd you
git remote add origin ../server.git
git fetch --quiet
git switch --quiet main
git merge --quiet --ff-only origin/main
git merge --quiet --no-edit plot
git push --quiet origin main
git push --quiet -u origin plot
