set -euo pipefail

figures=$(git log --format=%H --grep='^Figures for the submitted paper$')
git tag -a paper-2026 -m "Figures of the submitted paper" "$figures"
