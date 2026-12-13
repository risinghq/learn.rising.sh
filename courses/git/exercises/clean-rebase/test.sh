set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

[ "$(git log -1 --format=%s main)" = "Add the readme" ] &&
	pass "main is unchanged" ||
	fail "main must not change; do the work on rk4"

[ "$(git rev-parse rk4^ 2>/dev/null)" = "$(git rev-parse main)" ] &&
	pass "rk4 starts at the tip of main" ||
	fail "the parent of rk4 must be the tip of main"

count=$(git rev-list --count main..rk4)
[ "$count" = 1 ] &&
	pass "rk4 has one commit of its own" ||
	fail "rk4 must have 1 commit of its own and has $count"

[ "$(git log -1 --format=%B rk4 | sed '/^$/d')" = "Add the RK4 integrator" ] &&
	pass "the message is 'Add the RK4 integrator'" ||
	fail "the message must be exactly 'Add the RK4 integrator'"

# Blob ids of the two files at the tip of rk4 as setup.sh leaves it.
while read -r blob path; do
	[ "$(git rev-parse "rk4:$path" 2>/dev/null)" = "$blob" ] &&
		pass "$path is unchanged" ||
		fail "$path must match the original rk4"
done <<'EOF'
acb98c5cfd99e53c390501281ea6b4c6f4a900f5 integrator.py
faa5cc1b4683333dbfe43c8d98b885abd0711c89 test_integrator.py
EOF
for path in LICENSE readme.md; do
	git cat-file -e "rk4:$path" 2>/dev/null &&
		pass "$path from main is on rk4" ||
		fail "rk4 must contain $path from main"
done

verdict
