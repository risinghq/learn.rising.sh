# Molecular dynamics: a box without walls

A real sample holds about $10^23$ atoms. A computer holds a few hundred. Walls
would then matter far too much, since a large share of the atoms would touch
them. Periodic boundaries remove the walls: the box repeats in every direction,
and an atom that leaves on one side comes back on the other.

This lesson builds the box: periodic distances, a starting lattice, a
temperature, and the force on every atom.

You need the Lennard-Jones lesson.

## Wrapping and the nearest image

Two things follow from the repeated box. A position is only defined up to a
multiple of the box length $L$, so we fold it back into $[0, L)$ after every
step:

```exercise
wrap-position
```

And an atom interacts with the nearest copy of every other atom, not only the
one inside the box. The separation along each axis is folded into $[-L/2, L/2]$.
This is the minimum image convention:

$$
Delta x -> Delta x - L dot "round"(Delta x / L)
$$

```exercise
min-image
```

It is valid when the cutoff of the force is below $L/2$. Then an atom never sees
two images of the same neighbour.

**Think.** You shrink the box to 32 atoms at density 0.8, so $L / 2 = 1.71$, and
keep a cutoff of 2.5. The program runs without a complaint. What is wrong?

<details data-kind="written" data-id="cutoff-half-box">
<summary>Answer</summary>

Two images of the same atom can now sit within 2.5 of you, one on each side. The
minimum image keeps only the nearer one, so the force from the other is lost. As
an atom crosses the halfway point its image switches sides and the force jumps.
The result is the physics of no real system, and nothing in the output says so.
Use a bigger box or a shorter cutoff, and let the program refuse $r_c > L / 2$.

- Some pairs inside the cutoff are missed.
- The force jumps when the nearest image switches sides.
- The code should check that $r_c$ is at most $L / 2$.

</details>

## Starting lattice and temperature

Random positions would put some atoms almost on top of each other, and the force
there is enormous. We start on a lattice instead. A face-centred cubic (fcc)
crystal has 4 atoms per cell, and it is the ground state of argon. With $M$
cells on a side we get $4 M^3$ atoms.

The velocities are drawn from a Gaussian, so the speeds follow the
Maxwell-Boltzmann law. Two fixes follow: we remove the average velocity, so the
box does not drift, and we scale to the temperature we want. In reduced units
$k = 1$ and the equipartition theorem gives

$$
3 / 2 N T = chevron.l sum 1/2 m v^2 chevron.r quad => quad T = (sum_i v_i^2) / (3 N)
$$

Removing the average velocity takes away 3 of the $3 N$ degrees of freedom, so
the strict count is $3 N - 3$. For 108 atoms the difference is 1%, and we keep
$3 N$.

```exercise
temperature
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


pos, L = fcc(3, 0.8)
v = maxwell(len(pos), 1.0, 7)
print(f"atoms = {len(pos)}   box L = {L:.4f}")
print(f"T = {temperature(v):.4f}")
print("total momentum =", np.round(v.sum(axis=0), 12) + 0.0)
d = pos[1] - pos[0]
print(f"nearest neighbour in the lattice = {math.sqrt((d @ d)):.4f}")
```

```text
atoms = 108   box L = 5.1299
T = 1.0000
total momentum = [0. 0. 0.]
nearest neighbour in the lattice = 1.2091
```

The 108 atoms sit in a box of length 5.13. The distance to the nearest neighbour
is 1.21, close to the minimum of the potential at 1.12, as it should for a
crystal at this density.

## The force on every atom

Each atom feels the sum of the forces from all the others, using the minimum
image and a cutoff $r_c$. The pair is used twice, once for each atom, with
opposite signs:

```exercise
all-pairs-force
```

The loop over all pairs costs $N^2$. That is fine for hundreds of atoms. Bigger
systems use cell lists to keep only the near neighbours, which brings the cost
down to order $N$.

Now run it. This is an isolated system, with fixed number of atoms, volume and
energy (NVE). The total energy should stay constant:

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


pos, L = fcc(3, 0.8)
v = maxwell(len(pos), 1.0, 7)
rc, dt = 2.5, 0.005
force, pot = forces(pos, L, rc)
e0 = pot + 0.5 * (v**2).sum()
print("step    T       U        E")
for n in range(1, 401):
    pos, v, force, pot = step(pos, v, force, dt, L, rc)
    if n % 100 == 0:
        e = pot + 0.5 * (v**2).sum()
        print(f"{n:4d}  {temperature(v):.3f}  {pot / len(pos):7.3f}  {e / len(pos):7.4f}")
```

```text
step    T       U        E
 100  0.537   -5.655  -4.8489
 200  0.513   -5.620  -4.8502
 300  0.570   -5.707  -4.8529
 400  0.521   -5.635  -4.8536
```

The temperature drops from its starting value of 1 to about 0.5 because the
kinetic energy flows into potential energy: a crystal started on its lattice is
at the bottom of the wells, and heat melts that order. The sum $E / N$ changes
in the fourth digit, about 0.1%. The integrator is not the cause. The change
comes from the cutoff: the potential jumps by $V(r_c) = -0.016$ when a pair
crosses $r_c$, and more pairs cross one way than the other while the crystal
melts. Subtract $V(r_c)$ from every pair and $E / N$ stays within 0.0002.

**Calculate.** The box holds 108 atoms. Using $T = 0.52$ at step 400, how much
kinetic energy does one atom carry on average?

<details data-kind="number" data-answer="0.78" data-rel=".01">
<summary>Answer</summary>

Each atom has three quadratic degrees of freedom, each worth $T / 2$. So $K /
N = 3 T / 2 = 0.78$ in units of $epsilon$.

</details>

## Summary

- Periodic boundaries replace walls: wrap positions into $[0, L)$ and use the
  minimum image for distances.
- The cutoff must be smaller than $L / 2$.
- The temperature of a three-dimensional system is $T = sum v^2 / (3 N)$ in
  reduced units.
- Start on a lattice so no atoms overlap, with Gaussian velocities and no net
  momentum.
- Every pair adds equal and opposite forces. Total energy is conserved up to
  small steps when a pair crosses the cutoff.

## To go further

Landau, Páez and Bordeianu, chapter 18, sections 18.4 and 18.5, describe the box
with periodic boundaries, the cutoff and the initial lattice. Thijssen, chapter
8, adds neighbour lists and the effect of the cutoff on the pressure.
