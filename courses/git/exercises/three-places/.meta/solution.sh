set -euo pipefail

git restore --staged notes.txt
git restore fit.py
git commit --quiet -m "Explain how to run the fit"
