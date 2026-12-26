set -euo pipefail

cd you
git remote add upstream ../project.git
git fetch --quiet upstream
git switch --quiet main
git merge --quiet --ff-only upstream/main
git push --quiet origin main
git switch --quiet -c add-me
printf 'Ada, first contribution\n' >contributors/ada.txt
git add contributors/ada.txt
git commit --quiet -m "Add Ada to the contributors"
git push --quiet -u origin add-me
git push --quiet upstream add-me
