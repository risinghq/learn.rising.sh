# Molecular dynamics: phases from atoms

You can ask the atoms what phase they are in. The answer is in the structure:
how likely is it to find a second atom at a distance $r$ from the first? That is
the radial distribution function $g(r)$. It shows one low peak for a gas, a few
damped peaks for a liquid, and shows sharp peaks for a solid.

This lesson sets the temperature, then measures $g(r)$ in three states.

You need the box lesson, for forces and the step.

## Setting the temperature

An NVE run keeps the energy and lets the temperature float. To reach a chosen
temperature we need to move energy in or out. The simplest way is to rescale the
velocities every few steps:

$$
v -> v sqrt(T_"target" / T)
$$

After the rescale the temperature is exactly $T_"target"$.

```exercise
rescale-velocities
```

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
    f_over_r = 24 * (2 * inv6**2 - inv6) / r2
    force = (f_over_r[:, :, None] * d).sum(axis=1)
    pot = 0.5 * (4 * (inv6**2 - inv6))[inside].sum()
    return force, pot


def step(pos, v, force, dt, L, rc):
    pos = (pos + v * dt + force * dt**2 / 2) % L
    new, pot = forces(pos, L, rc)
    v = v + (force + new) * dt / 2
    return pos, v, new, pot


def temperature(v):
    return (v**2).sum() / (3 * len(v))


def rescale(v, T_target):
    return v * math.sqrt(T_target / temperature(v))


pos, L = fcc(3, 0.8)
rc, dt = 2.5, 0.005
for label, target in [("free", None), ("thermostat", 1.0)]:
    p, v = pos.copy(), maxwell(len(pos), 2.0, 7)
    force, _ = forces(p, L, rc)
    temps = []
    for n in range(1, 201):
        p, v, force, _ = step(p, v, force, dt, L, rc)
        if target and n % 10 == 0:
            v = rescale(v, target)
        if n % 50 == 0:
            temps.append(f"{temperature(v):.3f}")
    print(f"{label:10s} T at steps 50, 100, 150, 200: {'  '.join(temps)}")
```

```text
free       T at steps 50, 100, 150, 200: 1.123  1.124  1.151  1.185
thermostat T at steps 50, 100, 150, 200: 1.000  1.000  1.000  1.000
```

Without a thermostat the temperature floats away from where we started. With it,
the reading is exactly 1.000 after each rescale. We use it only while
equilibrating. This crude method does not sample the true canonical ensemble.
After equilibration we switch to NVE and measure.

## The radial distribution function

Count the pairs whose separation falls in each shell $[r, r + Delta r)$ and
divide by the count an ideal gas of the same density would give:

$$
g(r) = (2 n(r)) / (N rho 4 pi r^2 Delta r)
$$

The factor 2 counts both atoms of a pair. For an ideal gas $g = 1$. Where $g >
1$ atoms are found more often than chance, and where $g < 1$ less.

```exercise
rdf-histogram
```

Three runs of 108 atoms use the same code and differ only in density and
temperature: a solid ($rho = 1.2$, $T = 0.4$), a liquid ($0.8$, $1.0$) and a gas
($0.1$, $1.5$). Each equilibrates for 200 steps, then averages $g(r)$ over 20
snapshots.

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
    f_over_r = 24 * (2 * inv6**2 - inv6) / r2
    force = (f_over_r[:, :, None] * d).sum(axis=1)
    pot = 0.5 * (4 * (inv6**2 - inv6))[inside].sum()
    return force, pot


def step(pos, v, force, dt, L, rc):
    pos = (pos + v * dt + force * dt**2 / 2) % L
    new, pot = forces(pos, L, rc)
    v = v + (force + new) * dt / 2
    return pos, v, new, pot


def temperature(v):
    return (v**2).sum() / (3 * len(v))


def rescale(v, T_target):
    return v * math.sqrt(T_target / temperature(v))


def rdf(pos, L, nbins, rmax):
    n = len(pos)
    d = pos[:, None, :] - pos[None, :, :]
    d -= L * np.round(d / L)
    r = np.sqrt((d**2).sum(axis=2))[np.triu_indices(n, 1)]
    counts, edges = np.histogram(r, bins=nbins, range=(0, rmax))
    shell = 4 * np.pi / 3 * (edges[1:] ** 3 - edges[:-1] ** 3)
    return 2 * counts / (n * (n / L**3) * shell)


def simulate(rho, T, M=3, equil=200, sample=200, seed=7):
    pos, L = fcc(M, rho)
    v = maxwell(len(pos), T, seed)
    rc, dt = min(2.5, L / 2), 0.005
    force, _ = forces(pos, L, rc)
    g, count = 0, 0
    for n in range(equil + sample):
        pos, v, force, _ = step(pos, v, force, dt, L, rc)
        if n < equil and n % 10 == 0:
            v = rescale(v, T)
        if n >= equil and n % 10 == 0:
            g = g + rdf(pos, L, 11, 2.2)
            count += 1
    return temperature(v), g / count


states = {"solid": (1.2, 0.4), "liquid": (0.8, 1.0), "gas": (0.1, 1.5)}
results = {name: simulate(rho, T) for name, (rho, T) in states.items()}
print("  r     solid  liquid    gas")
for k in range(2, 11):
    r = (k + 0.5) * 0.2
    row = "  ".join(f"{results[s][1][k]:6.2f}" for s in states)
    print(f"{r:.1f}  {row}")
```

```text
  r     solid  liquid    gas
0.5    0.00    0.00    0.00
0.7    0.00    0.00    0.00
0.9    0.19    0.24    0.26
1.1    3.15    2.23    1.68
1.3    0.02    1.18    1.51
1.5    0.86    0.68    1.07
1.7    0.64    0.75    0.99
1.9    1.70    1.02    1.11
2.1    0.89    1.20    1.17
```

Each row is a shell 0.2 wide, labelled by its middle. The first two are empty in
every column, because the repulsive wall forbids it. The columns then separate:

- **Solid.** A tall peak of 3.15 at $r = 1.1$, then $g = 0.02$ at 1.3: almost no
  atom sits between the first and second shell. The peak at 1.9, the third
  shell, is sharp too. This is a lattice.
- **Liquid.** The first peak is lower at 2.23 and the gap at 1.3 is filled in
  ($g = 1.18$). The later peaks wash out toward 1.
- **Gas.** The peak is only 1.68, and the curve is flat near 1 from 1.5 on. No
  shell is left past the first.

```figure
rdf-viewer
```

The integral of $4 pi rho r^2 g(r)$ over the first peak gives the number of
nearest neighbours, 12 for a perfect fcc solid. This is how experiments read
structure from neutron and X-ray scattering.

**Think.** In which column is $g(1.1) / g(1.3)$ largest?

<details data-kind="written" data-id="rdf-largest-ratio">
<summary>Answer</summary>

The solid: $3.15 / 0.02 approx 150$. For the liquid it is $2.23 / 1.18 = 1.9$
and for the gas $1.68 / 1.51 = 1.1$. A large ratio means a deep gap between
shells.

- The solid has the largest ratio, about 150.
- The liquid is about 1.9 and the gas about 1.1.
- A large ratio means a deep gap between shells.

</details>

**Calculate.** The table stops at $r = 2.2$. For the solid, 108 atoms at density
1.2, what is the largest $r$ at which $g(r)$ still means something?

<details data-kind="number" data-answer="2.24" data-rel=".01">
<summary>Answer</summary>

Half the box. $L = (108 / 1.2)^(1/3) = 4.48$, so $L / 2 = 2.24$. A sphere wider
than that sticks out of the box, the minimum image finds no pairs in the part
outside, and $g(r)$ falls for no physical reason. The cutoff of the force has
the same limit, which is why the code takes the smaller of 2.5 and $L / 2$. To
see further shells you need more atoms.

</details>

## Summary

- Rescaling the velocities by $sqrt(T_"target" / T)$ sets the temperature while
  equilibrating.
- The radial distribution function $g(r)$ counts pairs by distance, normalised
  by the ideal gas.
- Solids show sharp peaks and deep gaps, liquids a damped first peak and a flat
  tail, and gases one low peak and then a flat line at 1.
- Measure after equilibrating, in NVE, averaging over many snapshots.

## To go further

Landau, Páez and Bordeianu, chapter 18, section 18.6, runs an argon box and
reads off its structure. Thijssen, chapter 8, covers thermostats such as
Nosé-Hoover that give the correct fluctuations, and further measurable
quantities such as pressure and diffusion.
