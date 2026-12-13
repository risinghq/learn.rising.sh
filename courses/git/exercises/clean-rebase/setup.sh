set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

cat >integrator.py <<'EOF'
def euler(f, y, t, dt):
    return y + dt * f(t, y)
EOF
git add integrator.py
commit -m "Add the Euler integrator"

git switch --quiet -c rk4
cat >>integrator.py <<'EOF'


def rk4(f, y, t, dt):
    k1 = f(t, y)
EOF
commit -am "wip"
cat >>integrator.py <<'EOF'
    k2 = f(t + dt / 2, y + dt * k1 / 2)
    k3 = f(t + dt / 2, y + dt * k2 / 2)
    k4 = f(t + dt, y + dt * k2)
    return y + dt * (k1 + 2 * k2 + 2 * k3 + k4) / 6
EOF
commit -am "wip rk4"
sed -i.bak 's|dt \* k2)$|dt * k3)|' integrator.py && rm integrator.py.bak
commit -am "fix typo"
printf 'from integrator import euler, rk4\n' >test_integrator.py
git add test_integrator.py
commit -m "works now"

git switch --quiet main
printf 'MIT License\n' >LICENSE
git add LICENSE
commit -m "Add the license"
printf '# Integrators\n' >readme.md
git add readme.md
commit -m "Add the readme"
