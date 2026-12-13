set -euo pipefail

git fsck --lost-found --no-progress >/dev/null 2>&1
for blob in .git/lost-found/other/*; do
	if grep -q '^2025-12,' "$blob"; then
		cp "$blob" results.csv
	elif grep -q '^draft' "$blob"; then
		cp "$blob" notes.txt
	fi
done
git add results.csv notes.txt
git commit --quiet -m "Recover everything"
