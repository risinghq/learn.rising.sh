set -euo pipefail

printf 'y\nn\n' | git add -p spectrum.py >/dev/null
git commit --quiet -m "Use the right factor for the FWHM"
