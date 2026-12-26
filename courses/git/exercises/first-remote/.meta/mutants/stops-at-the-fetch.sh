set -euo pipefail

cd you
git remote add origin ../server.git
git fetch --quiet
git push --quiet -u origin plot
