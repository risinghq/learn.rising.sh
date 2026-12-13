set -euo pipefail

git fsck --lost-found --no-progress >/dev/null 2>&1
for blob in .git/lost-found/other/*; do
	if grep -q '^2025-06,' "$blob" && ! grep -q '^2025-07,' "$blob"; then
		cp "$blob" results.csv
	fi
done
git add results.csv
git commit --quiet -m "Recover the results"
