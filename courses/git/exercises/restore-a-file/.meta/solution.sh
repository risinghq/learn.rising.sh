set -euo pipefail

git restore --source=HEAD~3 spectrum.py
git commit --quiet -am "Restore spectrum.py from before the refactor"
