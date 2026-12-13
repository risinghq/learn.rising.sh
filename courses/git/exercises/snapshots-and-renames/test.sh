set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

check_answer 1 e297b24257f9e8954fdda163c3ff5a8b1441f87d object
check_answer 2 d8263ee9860594d2806b0dfd1bfd17528b0ba2a4
check_answer 3 54299a48fb3ae76c848b3acc12248574d05d81b8

verdict
