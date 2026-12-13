set -euo pipefail

message=$(git log -1 --format=%s)
tag=$(git describe --tags --abbrev=0)
after=$(git rev-list --count v1.0..HEAD)

printf '1=%s\n2=%s\n3=%s\n' "$message" "$tag" "$after" >answers.txt
