set -euo pipefail

made=$(head -n 1 results/table.csv | awk '{print $NF}')
message=$(git log -1 --format=%s "$made")
tag=$(git tag --contains "$made" --sort=creatordate | head -n 1)
after=$(git rev-list --count "v1.0..$made")

printf '1=%s\n2=%s\n3=%s\n' "$message" "$tag" "$after" >answers.txt
