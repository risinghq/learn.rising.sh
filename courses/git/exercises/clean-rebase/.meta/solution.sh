set -euo pipefail

git switch --quiet rk4
git rebase main
git reset --soft main
git commit --quiet -m "Add the RK4 integrator"
