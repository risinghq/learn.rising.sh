set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

[ "$(git -C you rev-parse main 2>/dev/null)" = "$(git --git-dir=server.git rev-parse main)" ] &&
	pass "your main has Grace's commits" ||
	fail "run git pull in you/ so your main matches the server's"

check_answer 1 53c8664db3f1e9559d637c4f5b41d4b258f15dd3
check_answer 2 8c3c613e633f8ad25c1b49ad889a74de8e977b8b
check_answer 3 105d7d9ad3afc7bb78a0dec4d829880831605dfb
check_answer 4 71973301ab1939b2b253438b18961a293bcc15a9

verdict
