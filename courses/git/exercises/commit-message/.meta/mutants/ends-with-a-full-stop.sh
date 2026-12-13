set -euo pipefail

git commit --amend --quiet -F - <<'EOF'
Take the normalisation step from the data.

The new detector measures every 0.049 eV, so the fixed step made every
normalised spectrum 2% too high.
EOF
