# Pressure and the cutoff

A molecular dynamics run gives positions and velocities. The thermodynamic
quantities come from averages over them. The temperature is one. The pressure is
the next, and it needs the forces too.

You need the Lennard-Jones, periodic box and thermostat lessons.

## The virial

For ideal gas atoms, the pressure is $P = rho k T$. Forces between atoms add a
second term. A pair that repels pushes on the walls, and a pair that attracts
pulls the walls in. The virial equation collects both:

$$
P = rho k T + W / (3 V), quad W = sum_(i < j) bold(r)_(i j) dot bold(f)_(i j)
$$

$W$ is the sum over pairs of the separation times the force. In reduced units, a
pair at distance $r$ adds $r f(r) = 24 (2 r^(-12) - r^(-6))$. It is positive for
$r < 2^(1 slash 6)$, where the pair repels, zero at the minimum and negative
beyond it. We already compute this number in the force loop, as $r f$ for each
pair.

```exercise
virial-sum
```

## The cutoff changes the answer

The force routine ignores pairs beyond $r_c$. The pressure inherits that. Atoms
beyond the cutoff still attract, and each one pulls a little. Their sum is not
small, because the number of atoms at distance $r$ grows as $r^2$.

If we assume that the pair distribution is $g(r) = 1$ beyond $r_c$, the sum
becomes an integral. For the Lennard-Jones potential it has a closed form:

$$
P_"tail" = 16/3 pi rho^2 (2/3 r_c^(-9) - r_c^(-3))
$$

```exercise
tail-pressure
```

We test it on a short run: 108 atoms at $rho = 0.8$ and $k T = 1$. The
thermostat holds the temperature for 300 steps, and we then sample 10
configurations from 300 free steps. For each, we compute the pressure with three
cutoffs. The largest cutoff that fits is $L slash 2 = 2.56$.

```python playground
import math
import random

import numpy as np


def fcc(M, rho):
    L = (4 * M**3 / rho) ** (1 / 3)
    a = L / M
    basis = np.array([[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]])
    cells = [(i, j, k) for i in range(M) for j in range(M) for k in range(M)]
    pos = np.array([(np.array(c) + b) * a for c in cells for b in basis])
    return pos, L


def maxwell(n, T, seed):
    rng = random.Random(seed)
    v = np.array([[rng.gauss(0, 1) for _ in range(3)] for _ in range(n)])
    v -= v.mean(axis=0)
    return v * math.sqrt(T / ((v**2).sum() / (3 * n)))


def forces(pos, L, rc):
    d = pos[:, None, :] - pos[None, :, :]
    d -= L * np.round(d / L)
    r2 = (d**2).sum(axis=2)
    np.fill_diagonal(r2, np.inf)
    inside = r2 < rc * rc
    inv6 = np.where(inside, r2**-3, 0.0)
    rf = 24 * (2 * inv6**2 - inv6)
    force = ((rf / r2)[:, :, None] * d).sum(axis=1)
    pot = 0.5 * (4 * (inv6**2 - inv6))[inside].sum()
    return force, pot, 0.5 * rf.sum()


def step(pos, v, force, dt, L, rc):
    pos = (pos + v * dt + force * dt**2 / 2) % L
    new, pot, w = forces(pos, L, rc)
    v = v + (force + new) * dt / 2
    return pos, v, new, pot, w


def temperature(v):
    return (v**2).sum() / (3 * len(v))


rho, N_CELLS, dt = 0.8, 3, 0.005
pos, L = fcc(N_CELLS, rho)
n = len(pos)
v = maxwell(n, 2.0, 1)
rc = 2.5
force, pot, w = forces(pos, L, rc)
for k in range(300):
    pos, v, force, pot, w = step(pos, v, force, dt, L, rc)
    if k % 10 == 9:
        v *= math.sqrt(1.0 / temperature(v))

snaps = []
for k in range(300):
    pos, v, force, pot, w = step(pos, v, force, dt, L, rc)
    if k % 30 == 0:
        snaps.append((pos.copy(), temperature(v)))


def pressure(p, T, rc):
    f, u, w = forces(p, L, rc)
    return rho * T + w / (3 * L**3)


def tail(rho, rc):
    return 16 / 3 * math.pi * rho**2 * (2 / 3 * rc**-9 - rc**-3)


print(f"N = {n}, L = {L:.3f}, rho = {rho}")
print("rc    P raw   tail   P corrected")
for rc in (1.8, 2.2, 2.5):
    raw = np.mean([pressure(p, T, rc) for p, T in snaps])
    t = tail(rho, rc)
    print(f"{rc:.1f}  {raw:6.1f} {t:6.1f}  {raw + t:6.1f}")
```

```text
N = 108, L = 5.130, rho = 0.8
rc    P raw   tail   P corrected
1.8     3.0   -1.8     1.2
2.2     2.1   -1.0     1.1
2.5     1.8   -0.7     1.1
```

The raw pressure falls from 3.0 to 1.8 as the cutoff grows. These are the same
atoms in the same places, so the pressure should not change. After we add the
tail, the three values agree to within 0.1. The cutoff $r_c = 1.8$ gives the
largest tail, and the correction fixes it as well as the one at 2.5.

### Before you run it, guess

We double the density to $rho = 1.6$ and keep $r_c$. How does the tail
correction change?

1. It doubles, because it is proportional to $rho$.
2. It quadruples, because it is proportional to $rho^2$.
3. It does not change, because it only depends on the cutoff.

<details data-answer="2">
<summary>Result</summary>

The answer is 2. Each atom sees twice as many neighbours beyond the cutoff, and
there are twice as many atoms to sum over. The tail enters through $rho^2$, as
the formula says. At high density, the cutoff matters more.
</details>

**Calculate.** What is the tail pressure at $rho = 0.8$ and $r_c = 2.5$? Use the
formula above.

<details data-kind="number" data-answer="-0.68" data-rel=".02">
<summary>Answer</summary>

$r_c^(-9) = 2.5^(-9) = 2.6 times 10^(-4)$ and $r_c^(-3) = 0.064$. The bracket is
$2/3 (2.6 times 10^(-4)) - 0.064 = -0.0638$. The prefactor is $16 pi slash 3
times 0.64 = 10.72$. The product is $-0.68$, as in the table.
</details>

## What the table shows

- The pressure is $rho k T$ plus a virial term, $W slash (3 V)$.
- Each pair adds $r f(r)$ to $W$: positive when it repels, negative when it
  attracts.
- A cutoff removes the attraction of far pairs, so the raw pressure is too high.
- The tail correction $P_"tail"$ assumes $g(r) = 1$ beyond $r_c$. It is
  proportional to $rho^2$.
- Report a pressure with its cutoff, or add the tail and check that it does not
  depend on $r_c$.

## To go further

- Landau and Páez, chapter 18, give the virial pressure and a $w slash 3$ term
  in the same form.
- The same tail argument gives a correction to the energy per atom, $u_"tail" =
  8/3 pi rho (r_c^(-9) slash 3 - r_c^(-3))$.
- The correction is wrong if $g(r)$ has not reached 1 at $r_c$. Plot $g(r)$ from
  the previous lesson and check where it flattens.
