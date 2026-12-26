set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
mkdir "$1"
cd "$1"

export GIT_AUTHOR_NAME="Grace Hopper" GIT_AUTHOR_EMAIL="grace@example.org"
export GIT_COMMITTER_NAME="Grace Hopper" GIT_COMMITTER_EMAIL="grace@example.org"

new_repo work
cd work
mkdir contributors
printf 'Grace, maintainer\n' >contributors/grace.txt
printf '# Peakfit\n\nFits peaks in a spectrum.\n' >readme.md
git add .
commit -m "Start the project"

git clone --quiet --bare . ../project.git
git --git-dir=../project.git remote remove origin
git clone --quiet --bare . ../fork.git
git --git-dir=../fork.git remote remove origin
git clone --quiet ../fork.git ../you

printf 'def gaussian(x, a, mu, sigma):\n    raise NotImplementedError\n' >peakfit.py
git add peakfit.py
commit -m "Sketch the Gaussian"
printf 'Alan, tests\n' >contributors/alan.txt
git add contributors
commit -m "Add Alan to the contributors"
git push --quiet ../project.git main

cd ..
rm -rf work
# The clone recorded an absolute path; a relative one survives a moved folder.
git -C you remote set-url origin ../fork.git
