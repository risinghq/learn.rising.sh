set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../lib.sh"
isolate_git
new_repo "$1"
