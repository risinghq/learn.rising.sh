set -euo pipefail

git restore --source=HEAD~2 spectrum.py
git commit --quiet --allow-empty -am "Restore spectrum.py from before the refactor"
