set -euo pipefail

cd you
git fetch --quiet
git switch --quiet main
git pull --quiet --no-rebase --no-edit
git push --quiet origin main
git switch --quiet fit
git pull --quiet --rebase
git rebase main
git push --quiet --force-with-lease origin fit
git switch --quiet main
