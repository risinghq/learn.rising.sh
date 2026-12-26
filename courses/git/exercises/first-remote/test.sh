set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

server() {
	git --git-dir=server.git "$@"
}

you() {
	git -C you "$@" 2>/dev/null
}

# Grace's commit on the server's main, as setup.sh pushes it.
grace_main=7284ab15fd9c1ad82afd9ceb9e1b5b4d7a9d04d8

server_from_you=$(you ls-remote origin refs/heads/main | cut -f1)
[ -n "$server_from_you" ] && [ "$server_from_you" = "$(server rev-parse main)" ] &&
	pass "origin is the server" ||
	fail "in you, the remote origin must point to ../server.git"

[ "$(server rev-parse main)" = "$grace_main" ] &&
	pass "the server's main is unchanged" ||
	fail "the server's main must still end at Grace's 'Add the detector calibration'"

[ "$(you rev-parse main)" = "$grace_main" ] &&
	pass "your main has Grace's commit" ||
	fail "your main must be the same commit as the server's; a fetch moves only origin/main"

[ "$(server log -1 --format=%s plot 2>/dev/null)" = "Plot the spectrum" ] &&
	[ "$(server rev-parse plot 2>/dev/null)" = "$(you rev-parse plot)" ] &&
	pass "the server has your plot branch" ||
	fail "the server must have the branch plot, at the same commit as yours"

[ "$(you rev-parse --abbrev-ref 'plot@{upstream}')" = "origin/plot" ] &&
	pass "plot follows origin/plot" ||
	fail "your plot must follow origin/plot; see 'git branch -vv'"

verdict
