set -euo pipefail

git bisect start HEAD "$(git rev-list --max-parents=0 HEAD)"
git bisect run python3 simulate.py
git rev-parse 'refs/bisect/bad^' >answer.txt
git bisect reset
