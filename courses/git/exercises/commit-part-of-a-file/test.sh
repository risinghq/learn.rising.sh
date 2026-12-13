set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

count=$(git rev-list --count main 2>/dev/null)
if [ "${count:-0}" != 2 ]; then
	fail "main must have exactly 1 new commit on top of 'Load a spectrum and measure its peak' (has $((${count:-1} - 1)))"
	verdict
fi
pass "main has 1 new commit"

[ "$(git log -1 --format=%B main | sed '/^$/d')" = "Use the right factor for the FWHM" ] &&
	pass "the message is 'Use the right factor for the FWHM'" ||
	fail "the commit's message must be exactly 'Use the right factor for the FWHM'"

committed=$(show main spectrum.py)
printf '%s\n' "$committed" | command grep -q 'return 2.355 \* sigma' &&
	pass "the commit has the fix" ||
	fail "the commit must change the factor in fwhm() to 2.355"

printf '%s\n' "$committed" | command grep -q 'print(' &&
	fail "the debug print must not be committed" ||
	pass "the debug print is not committed"

command grep -q 'print("area step", step)' spectrum.py 2>/dev/null &&
	pass "the debug print is still in your working tree" ||
	fail "keep the debug print in your working tree"

verdict
