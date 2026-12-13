# Shared helpers for exercise setup.sh and test.sh scripts.
# Source it; it defines functions and sets no options of its own.

# Setup runs with fixed identity, fixed dates and no user config, so every
# participant gets the same object hashes for the same challenge.
isolate_git() {
	export GIT_CONFIG_GLOBAL=/dev/null
	export GIT_CONFIG_NOSYSTEM=1
	export GIT_AUTHOR_NAME="Ada Lovelace"
	export GIT_AUTHOR_EMAIL="ada@example.org"
	export GIT_COMMITTER_NAME="Ada Lovelace"
	export GIT_COMMITTER_EMAIL="ada@example.org"
	export TZ=UTC
	BOOTCAMP_CLOCK=1767225600 # 2026-01-01T00:00:00Z
}

new_repo() {
	git init --quiet --initial-branch=main "$1"
}

# Each commit is one hour after the previous one.
commit() {
	BOOTCAMP_CLOCK=$((BOOTCAMP_CLOCK + 3600))
	GIT_AUTHOR_DATE="@$BOOTCAMP_CLOCK +0000" \
		GIT_COMMITTER_DATE="@$BOOTCAMP_CLOCK +0000" \
		git commit --quiet --no-gpg-sign "$@"
}

python_cmd() {
	if command -v python3 >/dev/null 2>&1; then
		echo python3
	else
		echo python
	fi
}

# test.sh reports in TAP through these. fail() counts problems so a test can
# list every missing piece before it exits.
BOOTCAMP_FAILURES=0
BOOTCAMP_TESTS=0

pass() {
	BOOTCAMP_TESTS=$((BOOTCAMP_TESTS + 1))
	printf 'ok %d - %s\n' "$BOOTCAMP_TESTS" "$1"
}

fail() {
	BOOTCAMP_TESTS=$((BOOTCAMP_TESTS + 1))
	printf 'not ok %d - %s\n' "$BOOTCAMP_TESTS" "$1"
	BOOTCAMP_FAILURES=$((BOOTCAMP_FAILURES + 1))
}

verdict() {
	printf '1..%d\n' "$BOOTCAMP_TESTS"
	[ "$BOOTCAMP_FAILURES" -eq 0 ]
	exit
}

# Prints the content of PATH at REV, or nothing when it does not exist.
show() {
	git cat-file -p "$1:$2" 2>/dev/null
}

# Prints answer N from answers.txt in lower case, trimmed, with runs of spaces
# made one, and without a leading "./" or a trailing "()".
answer() {
	sed -n "s/^$1=//p" answers.txt 2>/dev/null | head -n 1 |
		tr '[:upper:]' '[:lower:]' |
		sed 's/[[:space:]]\{1,\}/ /g; s/^ //; s/ $//; s/^\.\///; s/()$//'
}

# check_answer N EXPECTED [object]
#
# EXPECTED is the blob hash of the normalized answer, so reading a checker does
# not give the answer away. With "object", the answer names a git object by a
# hash of 4 or more digits, and its full hash is compared.
check_answer() {
	local given
	given=$(answer "$1")
	if [ -z "$given" ]; then
		fail "answer $1 is missing"
		return
	fi
	if [ "${3:-}" = object ]; then
		case $given in
		*[!0-9a-f]* | ? | ?? | ???) given= ;;
		*) given=$(git rev-parse --verify --quiet "$given") ;;
		esac
	fi
	if [ "$(printf '%s' "$given" | git hash-object --stdin)" = "$2" ]; then
		pass "answer $1"
	else
		fail "answer $1 is not right"
	fi
}
