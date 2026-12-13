set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

cat >constants.py <<'EOF'
# Physical constants in SI units.
c = 3e8  # m/s
h = 6.626e-34  # J s
k_B = 1.38e-23  # J/K
EOF
git add constants.py
commit -m "Add the constants"

git switch --quiet -c codata-2018
cat >constants.py <<'EOF'
# Physical constants in SI units.
c = 299792458  # m/s
h = 6.62607015e-34  # J s
k_B = 1.380649e-23  # J/K
EOF
commit -am "Use the exact CODATA 2018 values"

git switch --quiet main
cat >constants.py <<'EOF'
# Physical constants in SI units.
c = 3e8  # m/s, speed of light
h = 6.626e-34  # J s, Planck constant
k_B = 1.38e-23  # J/K, Boltzmann constant
G = 6.674e-11  # m^3 kg^-1 s^-2, gravitational constant
EOF
commit -am "Document the constants and add G"
