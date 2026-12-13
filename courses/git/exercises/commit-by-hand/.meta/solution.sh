set -euo pipefail

hello=$(printf 'hello world\n' | git hash-object -w --stdin)
position=$(printf 't,x\n0,0\n1,4.9\n' | git hash-object -w --stdin)
git update-index --add --cacheinfo "100644,$hello,hello.txt"
git update-index --add --cacheinfo "100644,$position,data/position.csv"
tree=$(git write-tree)
commit=$(echo "First commit without porcelain" | git commit-tree "$tree")
git update-ref refs/heads/main "$commit"
