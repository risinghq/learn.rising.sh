set -euo pipefail

backup_blob=$(git rev-parse HEAD:backup/constants.py)
first=$(git rev-list --max-parents=0 HEAD)
blobs=$(git ls-tree -r "$first" | awk '{print $3}' | sort -u | wc -l)
if [ "$(git rev-parse "$first:notes.txt")" = "$(git rev-parse HEAD:notes.md)" ]; then
	new_blob=no
else
	new_blob=yes
fi

printf '1=%s\n2=%s\n3=%s\n' "$backup_blob" "$blobs" "$new_blob" >answers.txt
