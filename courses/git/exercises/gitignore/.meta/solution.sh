set -euo pipefail

printf '%s\n' results/ __pycache__/ a.out data/ >.gitignore
git rm --quiet -r --cached results __pycache__
git add .gitignore
git commit --quiet -m "Ignore generated files"
