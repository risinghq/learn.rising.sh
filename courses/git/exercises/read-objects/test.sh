set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

check_answer 1 f5f2738e2efe58996bb2f07e1e1b1ddb35fd31c7 object
check_answer 2 e440e5c842586965a7fb77deda2eca68612b1f53
check_answer 3 f9efceead38023285d63a4621712c527e2277617 object

verdict
