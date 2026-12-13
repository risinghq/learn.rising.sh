set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

[ "$(git log -1 --format=%s main 2>/dev/null)" = "Fine calibration" ] &&
	pass "main ends at 'Fine calibration' again" ||
	fail "main must end at the commit 'Fine calibration' again"

[ "$(show main calibration.txt)" = "scale factor: 1.0021" ] &&
	pass "calibration.txt is on main" ||
	fail "calibration.txt is not on main"

if git rev-parse --verify --quiet refs/heads/rescue >/dev/null; then
	[ "$(git log -1 --format=%s rescue)" = "Fit with the corrected background" ] &&
		pass "rescue points to the last commit of the experiment" ||
		fail "rescue must point to the last commit of the deleted branch"
	show rescue result.txt | command grep -q '125.1 GeV' &&
		pass "result.txt with 125.1 GeV is safe" ||
		fail "result.txt on rescue does not have the final fit"
else
	fail "create the branch rescue at the last commit of experiment"
fi

verdict
