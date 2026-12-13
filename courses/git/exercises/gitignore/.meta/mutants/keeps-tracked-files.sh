set -euo pipefail

printf '%s\n' results/ __pycache__/ a.out data/ >.gitignore
git add .gitignore
git commit --quiet -m "Ignore generated files"
