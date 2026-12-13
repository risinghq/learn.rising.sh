set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

server() {
	git --git-dir=server.git "$@"
}

# Grace's commit on main and her fit.py on fit, as setup.sh pushes them.
grace_main=546a328697f1b98a777c2c76cd18bad9b373030b
grace_fit_py=991ff9bac00671d4dc91f341b7cb1259c460e39d

[ "$(server rev-parse main~1 2>/dev/null)" = "$grace_main" ] &&
	pass "Grace's calibration commit is on the server's main, unchanged" ||
	fail "the parent of main on the server must be Grace's 'Add the detector calibration'"

[ "$(server log -1 --format=%s main)" = "Plot the spectrum" ] &&
	pass "your plot commit is on top of the server's main" ||
	fail "the server's main must end with your 'Plot the spectrum'"

[ -z "$(server rev-list --merges main)" ] &&
	pass "the server's main has no merge commits" ||
	fail "the server's main must have no merge commits; rebase instead of merge"

[ "$(server rev-parse fit~2 2>/dev/null)" = "$(server rev-parse main)" ] &&
	pass "fit starts at the tip of the server's main" ||
	fail "fit on the server must have 2 commits on top of the server's main"

[ "$(server log -1 --format=%s fit~1 2>/dev/null)" = "Fit a Gaussian to the peak" ] &&
	[ "$(server log -1 --format=%s fit)" = "Return the errors of the fit" ] &&
	pass "fit has your commit, then Grace's" ||
	fail "fit must have 'Fit a Gaussian to the peak', then Grace's 'Return the errors of the fit'"

[ "$(server rev-parse fit:fit.py 2>/dev/null)" = "$grace_fit_py" ] &&
	pass "fit.py has Grace's error estimate" ||
	fail "fit.py on the server's fit must keep Grace's change"

for branch in main fit; do
	[ "$(git -C you rev-parse "$branch" 2>/dev/null)" = "$(server rev-parse "$branch")" ] &&
		pass "your $branch matches the server" ||
		fail "your $branch and the server's $branch must be the same commit"
done

verdict
