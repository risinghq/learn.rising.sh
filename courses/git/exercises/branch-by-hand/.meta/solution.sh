set -euo pipefail

figure=$(git log --format=%H --grep='^Add the figure script$')
git update-ref refs/heads/paper "$figure"
