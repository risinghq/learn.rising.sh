set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
mkdir "$1"
cd "$1"
top=$(pwd)

# server.git stands in for GitHub. After your clone was made, Grace pushes three
# small commits to main and a branch of 120 survey files, so one pull receives
# more objects than fetch-pack.c unpacks loose.
git init --quiet --bare --initial-branch=main server.git
git clone --quiet server.git you 2>/dev/null
git -C you config pull.rebase false
cd you
printf '# Survey\n\nWater samples from the river stations.\n' >readme.md
git add readme.md
commit -m "Add the readme"
git push --quiet origin main

cd "$top"
git clone --quiet server.git grace
cd grace
export GIT_AUTHOR_NAME="Grace Hopper" GIT_AUTHOR_EMAIL="grace@example.org"
export GIT_COMMITTER_NAME="Grace Hopper" GIT_COMMITTER_EMAIL="grace@example.org"
printf 'station,river\nS01,Rimac\nS02,Chillon\n' >stations.csv
git add stations.csv
commit -m "List the stations"
printf 'import csv\n' >load.py
git add load.py
commit -m "Start the loader"
printf 'S03,Lurin\n' >>stations.csv
commit -am "Add the Lurin station"
git push --quiet origin main

git switch --quiet -c samples
mkdir samples
for i in $(seq -w 1 120); do
	printf 'day,ph,nitrate\n%s,7.%s,0.%s\n' "$i" "$i" "$i" >"samples/day$i.csv"
done
git add samples
commit -m "Add 120 days of samples"
git push --quiet origin samples

cd "$top"
rm -rf grace
cat >answers.txt <<'TXT'
# Answer after each = sign. Run the commands inside you/ with GIT_TRACE=1, and
# read the source of git v2.53.0 for the rest.

# 1. Run GIT_TRACE=1 git pull in you/. Which git command does pull start to
#    join what it fetched to your main? Write one word, without "git".
1=

# 2. In the same trace, which git command stores the objects the fetch
#    received? Write one word, without "git".
2=

# 3. fetch-pack.c: a fetch that receives fewer objects than a limit writes
#    them as loose objects. What is the default limit? Write the number.
3=

# 4. git.c: which function prints the "trace: built-in" line?
4=
TXT
