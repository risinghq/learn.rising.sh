set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

parent=7ecda4d9069253594ae496d308dd51351001b1de
tree=840f1cfef16b01d9d1b33500c413ee07f0ca2975

count=$(git rev-list --count main 2>/dev/null)
if [ "${count:-0}" != 2 ]; then
	fail "main must have 2 commits, as it had at the start (has ${count:-0})"
	verdict
fi
pass "main still has 2 commits"

[ "$(git rev-parse main^)" = "$parent" ] &&
	pass "the first commit is unchanged" ||
	fail "change only the last commit, not the one before it"

[ "$(git rev-parse 'main^{tree}')" = "$tree" ] &&
	pass "the last commit holds the same files as before" ||
	fail "the last commit must hold the same change as before; change only its message"

message=$(git log -1 --format=%B main)
subject=$(printf '%s\n' "$message" | sed -n 1p)
second=$(printf '%s\n' "$message" | sed -n 2p)
body=$(printf '%s\n' "$message" | sed '1,2d' | tr -d '[:space:]')

case $(printf '%s' "$subject" | tr '[:upper:]' '[:lower:]') in
'' | wip | fix | fixes | update | changes) fail "the subject must say what the commit does" ;;
*) pass "the subject is not 'wip'" ;;
esac

[ "${#subject}" -le 72 ] &&
	pass "the subject has 72 characters or fewer" ||
	fail "the subject has ${#subject} characters; keep it to 72 or fewer"

case $subject in
*.) fail "the subject must not end with a full stop" ;;
*) pass "the subject has no full stop at the end" ;;
esac

[ -z "$second" ] && [ -n "$body" ] &&
	pass "a blank line and a body follow the subject" ||
	fail "after the subject, leave a blank line and write a body that says why"

verdict
