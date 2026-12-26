set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

project() {
	git --git-dir=project.git "$@"
}

fork() {
	git --git-dir=fork.git "$@" 2>/dev/null
}

you() {
	git -C you "$@" 2>/dev/null
}

# The original's main, as setup.sh leaves it.
project_main=9405fd7c289d8f6161cc77e5692702d56780d138

[ "$(project for-each-ref --format='%(refname) %(objectname)')" = "refs/heads/main $project_main" ] &&
	pass "the original is unchanged" ||
	fail "project.git must keep its one branch, main, where it was; push to origin instead"

upstream_main=$(you ls-remote upstream | sed -n 's/[[:space:]]refs\/heads\/main$//p')
you_fetch=$(you config remote.upstream.url)
[ "$upstream_main" = "$project_main" ] && case $you_fetch in *project.git*) true ;; *) false ;; esac &&
	pass "upstream is the original" ||
	fail "in you, the remote upstream must point to ../project.git"

[ "$(you rev-parse main)" = "$project_main" ] &&
	pass "your main matches the original's" ||
	fail "your main must be the same commit as the original's main"

[ "$(fork rev-parse main)" = "$project_main" ] &&
	pass "your fork's main matches the original's" ||
	fail "your fork's main must be the same commit as the original's main; push main to origin"

[ "$(fork rev-parse add-me~1)" = "$project_main" ] &&
	pass "add-me is one commit on top of the original's main" ||
	fail "your fork must have a branch add-me with one commit on top of the original's main"

added=$(fork diff --name-status "$project_main" add-me)
case $added in
*$'\n'*) one_file=no ;;
A$'\t'contributors/*.txt) one_file=yes ;;
*) one_file=no ;;
esac
[ "$one_file" = yes ] &&
	pass "add-me adds your file and nothing else" ||
	fail "add-me must add one file, contributors/<your name>.txt, and change nothing else"

verdict
