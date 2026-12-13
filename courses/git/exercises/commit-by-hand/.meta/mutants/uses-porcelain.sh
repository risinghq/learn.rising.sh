set -euo pipefail

printf 'hello world\n' >hello.txt
mkdir -p data
printf 't,x\n0,0\n1,4.9\n' >data/position.csv
git add hello.txt data/position.csv
git commit --quiet -m "First commit with porcelain"
