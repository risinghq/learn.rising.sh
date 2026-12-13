set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

channels=f81ea7116a8a53188a11788e658f8a26862ef52f
gev_with_readme_and_channels=78230d2453b3458b0c99fcd565914d6ca05a1bc0

[ "$(git rev-parse --verify --quiet 'main^')" = "$channels" ] &&
	pass "main adds one commit on top of 'Add the event count per channel'" ||
	fail "main must keep its history and add one commit on top of 'Add the event count per channel'"

[ "$(git rev-parse --verify --quiet 'main^{tree}')" = "$gev_with_readme_and_channels" ] &&
	pass "main reports in GeV and keeps the README and the channel table" ||
	fail "main must undo both commits from new-units and keep every change made on main"

verdict
