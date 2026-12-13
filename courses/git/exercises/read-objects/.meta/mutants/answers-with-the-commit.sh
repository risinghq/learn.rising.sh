set -euo pipefail

blob=$(git rev-parse HEAD:src/fit.py)
entries=$(git ls-tree -r HEAD | wc -l)
first_commit=$(git rev-list --max-parents=0 HEAD)

printf '1=%s\n2=%s\n3=%s\n' "$blob" "$entries" "$first_commit" >answers.txt
