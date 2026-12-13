set -euo pipefail

cd you
git fetch --quiet
git switch --quiet main
git pull --quiet --rebase
git push --quiet origin main
git switch --quiet fit
git rebase main
git push --quiet --force origin fit
git switch --quiet main
