set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"
isolate_git
new_repo "$1"
cd "$1"

printf '# Oscillator\n\nA harmonic oscillator, integrated step by step.\n' >readme.md
cat >simulate.py <<'EOF'
import numpy as np


def energy(x, v, k=1.0, m=1.0):
    kinetic = 0.5 * m * v**2
    potential = -0.5 * k * x**2
    return kinetic + potential


def step(x, v, dt, k=1.0, m=1.0):
    a = -k * x / m
    v = v + a * dt
    x = x + v * dt
    return x, v


def run(x0, v0, dt, n):
    xs, vs = [x0], [v0]
    for _ in range(n):
        x, v = step(xs[-1], vs[-1], dt)
        xs.append(x)
        vs.append(v)
    return np.array(xs), np.array(vs)
EOF
git add readme.md simulate.py
commit -m "Integrate the oscillator"

# An afternoon of work, uncommitted: the fix, a debug print in the same hunk,
# a new function, and a scratch file.
sed -i.bak 's|potential = -0.5|potential = 0.5|' simulate.py
sed -i.bak 's|^    a = -k \* x / m$|&\
    print("step", x, v)|' simulate.py
rm simulate.py.bak
cat >>simulate.py <<'EOF'


def period(k=1.0, m=1.0):
    return 2 * np.pi * np.sqrt(m / k)
EOF
printf 'try dt = 0.01 next\n' >notes.txt
