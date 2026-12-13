set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

# simulate.py integrates a harmonic oscillator and fails when energy drifts.
# Commit 23 swaps the leapfrog step for explicit Euler, whose energy grows.
write_sim() {
	local version=$1 step
	if [ "$version" -lt 23 ]; then
		step='    v -= 0.5 * dt * x
    x += dt * v
    v -= 0.5 * dt * x'
	else
		step='    x, v = x + dt * v, v - dt * x'
	fi
	cat >simulate.py <<EOF
"""Harmonic oscillator. Exits with an error if the energy drifts more than 1e-3."""
# revision $version
import sys

x, v, dt = 1.0, 0.0, 0.01
initial_energy = 0.5 * (x * x + v * v)
for _ in range(10000):
$step
drift = abs(0.5 * (x * x + v * v) - initial_energy) / initial_energy
print(f"relative energy drift: {drift:.2e}")
sys.exit(0 if drift < 1e-3 else 1)
EOF
}

messages=("Adjust comments" "Refactor the loop" "Update the notes" "Clean up the code" "Change the output format")
for i in $(seq 1 40); do
	write_sim "$i"
	printf 'Notes from session %s\n' "$i" >>notes.md
	git add simulate.py notes.md
	commit -m "${messages[$((i % 5))]}"
done
