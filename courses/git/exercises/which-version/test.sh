set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

check_answer 1 f4744aaa908b299c85802fb5db1cf66a1de06f5e
check_answer 2 634650e090a7902e0a3d472a90c0aff286a13846
check_answer 3 d8263ee9860594d2806b0dfd1bfd17528b0ba2a4

verdict
