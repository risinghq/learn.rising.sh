set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

check_answer 1 3873b4683b3469d7a2d5ba59bf9a08700febc237
check_answer 2 42c3763a9ce725ecd96b133f2fce1b75b5e73feb
check_answer 3 2a48a8e584bcf11e851141cdd00638ad7476d06a
check_answer 4 d4658312917d1363d6f9d3286db0053a6ffc5f8b

verdict
