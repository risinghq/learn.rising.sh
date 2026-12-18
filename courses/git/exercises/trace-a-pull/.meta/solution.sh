set -euo pipefail

git -C you pull --quiet
cat >answers.txt <<'TXT'
1=merge
2=index-pack
3=100
4=run_builtin
TXT
