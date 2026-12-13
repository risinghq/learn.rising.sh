set -euo pipefail

backup_blob=$(git rev-parse HEAD:backup/constants.py)
first=$(git rev-list --max-parents=0 HEAD)
blobs=$(git ls-tree -r "$first" | wc -l)

printf '1=%s\n2=%s\n3=%s\n' "$backup_blob" "$blobs" yes >answers.txt
