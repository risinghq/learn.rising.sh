set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf 'import csv\n\nrows = list(csv.DictReader(open("results.csv")))\n' >report.py
git add report.py
commit -m "Read the monthly results"

table() {
	printf 'month,events,rate\n'
	local m
	for m in $(seq 1 "$1"); do
		printf '2025-%02d,%d,%d.%d\n' "$m" $((1000 + 37 * m)) $((m % 7 + 2)) $((m * 3 % 10))
	done
}

table 6 >results.csv
git add results.csv
table 12 >results.csv
git add results.csv
printf 'draft notes\n' >notes.txt
git add notes.txt
git reset --quiet --hard
