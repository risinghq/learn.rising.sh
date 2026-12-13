set -euo pipefail

last_fit=$(git log -g -1 --format=%H --grep-reflog='commit: Fit with the corrected background' HEAD)
git branch rescue "$last_fit"
git reset --hard 'HEAD@{1}'
