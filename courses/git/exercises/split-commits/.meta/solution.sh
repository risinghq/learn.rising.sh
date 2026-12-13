set -euo pipefail

# The sign fix and the debug print share a hunk: split it, take the fix.
printf 's\ny\nn\nn\n' | git add -p simulate.py >/dev/null
git commit --quiet -m "Fix the sign of the potential energy"

printf 'n\ny\n' | git add -p simulate.py >/dev/null
git commit --quiet -m "Add the analytic period"
