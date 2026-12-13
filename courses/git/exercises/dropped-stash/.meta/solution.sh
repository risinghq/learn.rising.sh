set -euo pipefail

stash=$(git fsck --unreachable --no-progress 2>/dev/null | awk '$2 == "commit" { print $3 }' |
	while read -r c; do git log -1 --format='%H %s' "$c"; done |
	awk '/exponential tail/ { print $1 }')
git stash apply --quiet "$stash"
git commit --quiet -am "Recover the exponential tail background"
