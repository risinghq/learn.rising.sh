set -euo pipefail

figures=$(git log --format=%H --grep='^Figures for the submitted paper$')
git tag paper-2026 "$figures"
