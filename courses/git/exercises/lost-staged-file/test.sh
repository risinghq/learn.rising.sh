set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

report=9e51b6d7537c5616449f97abef7d920036babf3e
full_year=0bfb6d79ce328c4a6f6c2d089f2338f4249772d5

[ "$(git rev-parse --verify --quiet 'main^')" = "$report" ] &&
	pass "main adds one commit on top of 'Read the monthly results'" ||
	fail "main must add one commit on top of 'Read the monthly results'"

case $(git rev-parse --verify --quiet main:results.csv) in
"$full_year") pass "results.csv on main has all twelve months" ;;
"") fail "commit results.csv on main" ;;
*) fail "results.csv on main is not the table with all twelve months of 2025" ;;
esac

[ -z "$(git ls-tree --name-only main notes.txt)" ] &&
	pass "the draft notes stay out of main" ||
	fail "notes.txt was a draft; leave it out of the commit"

verdict
