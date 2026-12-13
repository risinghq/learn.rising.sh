set -euo pipefail

blob=$(git rev-parse HEAD:src/fit.py)
entries=$(git cat-file -p 'HEAD^{tree}' | wc -l)
first_tree=$(git rev-parse "$(git rev-list --max-parents=0 HEAD)^{tree}")

printf '1=%s\n2=%s\n3=%s\n' "$blob" "$entries" "$first_tree" >answers.txt
