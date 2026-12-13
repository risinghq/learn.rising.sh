set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

check_answer 1 d7be48c6c0ef49846c37c0f88ec552c45eee3ab8 object
check_answer 2 7db45bede662d7f2d77b31ef9feffe9d176444ca
check_answer 3 e440e5c842586965a7fb77deda2eca68612b1f53

verdict
