set -euo pipefail

git merge codata-2018 || true
cat >constants.py <<'PY'
# Physical constants in SI units.
c = 299792458  # m/s, speed of light
h = 6.62607015e-34  # J s, Planck constant
k_B = 1.380649e-23  # J/K, Boltzmann constant
G = 6.674e-11  # m^3 kg^-1 s^-2, gravitational constant
PY
git add constants.py
git commit --no-edit
