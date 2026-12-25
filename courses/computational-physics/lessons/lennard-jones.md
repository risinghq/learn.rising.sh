# Molecular dynamics: the Lennard-Jones pair

A gas, a liquid and a solid are the same atoms with different energy. Molecular
dynamics shows this by brute force. It puts atoms in a box, computes the force
on each one, and integrates Newton's second law step by step.

This lesson builds the two parts every such program needs: the force between two
atoms, and an integrator that does not drift.

You need the leapfrog step and the energy drift from the first unit.

## The pair potential

Two neutral atoms attract at long range and repel when their clouds overlap. The
Lennard-Jones potential is the simplest formula with both:

$$
V(r) = 4 epsilon [ (sigma / r)^12 - (sigma / r)^6 ]
$$

The $r^(-6)$ term is the van der Waals attraction between induced dipoles. The
$r^(-12)$ term is a steep wall. Its power is chosen because it is the square of
the other, which is cheap to compute.

We use reduced units: $sigma = 1$, $epsilon = 1$ and the atom mass is 1. Lengths
are in units of $sigma$, energies in units of $epsilon$. For argon, $sigma$ is
0.34 nm and $epsilon / k$ is 120 K. One program then serves every substance that
follows this shape.

The force is minus the slope:

$$
F(r) = -(d V) / (d r) = 24 epsilon / r [ 2 (sigma / r)^12 - (sigma / r)^6 ]
$$

```exercise
lj-pair
```

```python playground
def lj_pair(r):
    inv6 = r**-6
    energy = 4 * (inv6**2 - inv6)
    force = 24 * (2 * inv6**2 - inv6) / r
    return energy, force


for r in [0.9, 1.0, 2 ** (1 / 6), 1.5, 2.0, 2.5, 3.0]:
    energy, force = lj_pair(r)
    print(f"r = {r:.3f}   V = {energy:8.4f}   F = {round(force, 4) + 0.0:8.4f}")
```

```text
r = 0.900   V =   6.6361   F = 138.6596
r = 1.000   V =   0.0000   F =  24.0000
r = 1.122   V =  -1.0000   F =   0.0000
r = 1.500   V =  -0.3203   F =  -1.1580
r = 2.000   V =  -0.0615   F =  -0.1816
r = 2.500   V =  -0.0163   F =  -0.0390
r = 3.000   V =  -0.0055   F =  -0.0109
```

The potential crosses zero at $r = 1$. The force vanishes at $r = 2^(1/6) =
1.122$, where the energy has its minimum of $-1$. Closer in, the force grows
fast: at $r = 0.9$ it is almost six times larger than at $r = 1$. Beyond $r =
2.5$ the energy is under 2% of the well depth, so we will cut it off there.

```figure
lj-curve
```

## Integrating the motion

Each atom has an acceleration $a = F / m$. The velocity-Verlet step is the
leapfrog of the first unit, written as one update of position and velocity:

$$
x(t + Delta t) = x + v Delta t + 1/2 a Delta t^2, quad
v(t + Delta t) = v + 1/2 (a + a') Delta t
$$

Here $a'$ is the acceleration at the new position. It is the same formula for
every atom in the box, in every dimension.

```exercise
velocity-verlet
```

Try it on the smallest system: two atoms, started at rest at $r = 1.3$, inside
the well. Only the separation matters. The reduced mass is $1 / 2$, so the
relative acceleration is $2 F(r)$ and the kinetic energy is $v^2 / 4$. The atoms
oscillate around the minimum, and the total energy should stay fixed.

```python playground
def force(r):
    inv6 = r**-6
    return 24 * (2 * inv6**2 - inv6) / r


def energy(r, v):
    inv6 = r**-6
    return v**2 / 4 + 4 * (inv6**2 - inv6)


def run(dt, t_end):
    r, v = 1.3, 0.0
    e0 = energy(r, v)
    worst = 0.0
    for _ in range(round(t_end / dt)):
        a = 2 * force(r)
        r = r + v * dt + a * dt**2 / 2
        v = v + (a + 2 * force(r)) * dt / 2
        worst = max(worst, abs(energy(r, v) - e0))
    return e0, worst


for dt in [0.02, 0.005]:
    e0, worst = run(dt, 20.0)
    print(f"dt = {dt}   E = {e0:.5f}   largest drift = {worst:.2e}")
```

```text
dt = 0.02   E = -0.65702   largest drift = 4.23e-03
dt = 0.005   E = -0.65702   largest drift = 2.63e-04
```

The energy stays within 1% of its start value, and the drift falls by a factor
of 16 when the step is 4 times smaller. The error is second order in $Delta t$,
as the method promises. It also stays bounded, because the method runs the same
backward in time and preserves volume in phase space. Euler does neither, so its
energy climbs steadily and heats the system. Long runs of $10^5$ steps and more
need this property.

**Calculate.** Take the first run, with $Delta t = 0.02$. Predict the drift for
$Delta t = 0.01$.

<details data-kind="number" data-answer="0.00106" data-rel=".05">
<summary>Answer</summary>

Second order means the drift scales as $Delta t^2$. Halving the step divides the
drift by 4, so it is about $4.23 times 10^(-3) / 4 = 1.06 times 10^(-3)$.

</details>

**Calculate.** Start the pair at rest at $r = 0.5$ instead, with $Delta t =
0.02$. How far does the separation change in the first step?

<details data-kind="number" data-answer="156" data-rel=".02">
<summary>Answer</summary>

At $r = 0.5$, $r^(-6) = 64$, so $F = 24 (2 times 64^2 - 64) / 0.5 approx 3.9
times 10^5$. The relative acceleration is twice that, and $1/2 a Delta t^2
approx 156$. The atoms jump 156 diameters apart in one step. No integrator
survives a start like this, which is why the next lesson places the atoms on a
lattice and not at random.

</details>

## Summary

- The Lennard-Jones potential is $V = 4 epsilon [(sigma/r)^12 - (sigma/r)^6]$,
  with a minimum of $-epsilon$ at $r = 2^(1/6) sigma$.
- In reduced units $sigma = epsilon = m = 1$, so one program covers every
  substance with this shape.
- The force is $24 / r [2 r^(-12) - r^(-6)]$, repulsive inside the minimum and
  attractive outside.
- Velocity Verlet has a second-order energy error, so it can run for millions of
  steps without heating the system.

## To go further

Landau, Páez and Bordeianu, chapter 18, sections 18.1 to 18.3, set up the
Lennard-Jones force and a small cluster of atoms. Thijssen, chapter 8, gives the
reduced units and the choice of integrator.
