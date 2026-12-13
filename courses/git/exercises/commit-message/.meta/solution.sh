set -euo pipefail

git commit --amend --quiet -F - <<'EOF'
Take the normalisation step from the data

normalise() divided by the area under the spectrum, computed with the fixed
step STEP = 0.05. The new detector measures every 0.049 eV, so every
normalised spectrum came out 2% too high.

Take the step from the data, as x[1] - x[0].
EOF
