set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

parents=$(git log -1 --format=%P main)
first=${parents%% *}
second=${parents#* }

if [ "$first" = "$second" ]; then
	fail "main must end at a merge commit with two parents"
	verdict
fi
pass "main ends at a merge"

[ "$(git log -1 --format=%s "$first")" = "Document the constants and add G" ] &&
	pass "the first parent is the old main" ||
	fail "the first parent must be the old main; run the merge from main"

[ "$second" = "$(git rev-parse codata-2018)" ] &&
	pass "the second parent is codata-2018" ||
	fail "the second parent must be codata-2018"

file=$(show main constants.py)
if printf '%s\n' "$file" | command grep -qE '^(<<<<<<<|=======|>>>>>>>)'; then
	fail "constants.py still has conflict markers"
fi

values=$(printf '%s\n' "$file" | "$(python_cmd)" -c '
import sys
ns = {}
exec(sys.stdin.read(), ns)
print(ns.get("c"), ns.get("h"), ns.get("k_B"), ns.get("G"))
' 2>/dev/null)
[ "$values" = "299792458 6.62607015e-34 1.380649e-23 6.674e-11" ] &&
	pass "c, h, k_B and G have the right values" ||
	fail "constants.py must give c, h and k_B from CODATA 2018 and keep G (got: ${values:-a Python error})"

for word in "speed of light" "Planck constant" "Boltzmann constant"; do
	printf '%s\n' "$file" | command grep -q "$word" ||
		fail "the comment '$word' was lost"
done

verdict
