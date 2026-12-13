set -euo pipefail

printf 'y\nn\n' | git add -p simulate.py >/dev/null
git commit --quiet -m "Fix the sign of the potential energy"

printf 'y\n' | git add -p simulate.py >/dev/null
git commit --quiet -m "Add the analytic period"
