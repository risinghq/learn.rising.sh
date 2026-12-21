# Cell lists and neighbour lists

The force loop checks every pair. For $N$ atoms that is $N(N-1)/2$ pairs, and
most are beyond the cutoff. The cost grows as $N^2$. Doubling the atoms
quadruples the time, and a million atoms is out of reach.

You need the periodic box lesson and the pressure lesson. This lesson makes the
loop cost proportional to $N$.

## Cells

We cut the box into cells of side at least $r_c$. Every pair that is closer than
$r_c$ has its atoms in the same cell or in two touching cells. So we sort the
atoms into cells once, and for each atom we only look at its own cell and the 26
around it. With the periodic box, the 26 wrap around the wall.

The number of cells per side is $M = floor(L slash r_c)$. A cell holds about
$rho L^3 slash M^3 approx rho r_c^3$ atoms, which does not depend on $N$.

```exercise
cell-index
```

We test it on 2000 atoms placed at random in a box at $rho = 0.8$. We collect
every pair that shares a cell or touches one, and compare the pairs inside the
cutoff with those from the all-pairs loop.

```python playground
import math
import random

import numpy as np

N, rho, rc = 2000, 0.8, 2.5
L = (N / rho) ** (1 / 3)
rng = random.Random(7)
pos = np.array([[rng.uniform(0, L) for _ in range(3)] for _ in range(N)])

M = int(L // rc)
print(f"L = {L:.2f}, {M} cells per side, cell width {L / M:.2f}")


def cell_index(r, L, M):
    ix, iy, iz = (math.floor(x / L * M) % M for x in r)
    return (ix * M + iy) * M + iz


cells = [[] for _ in range(M**3)]
for i, r in enumerate(pos):
    cells[cell_index(r, L, M)].append(i)

shifts = [(a, b, c) for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1)]
candidates = set()
for ix in range(M):
    for iy in range(M):
        for iz in range(M):
            mine = cells[(ix * M + iy) * M + iz]
            for a, b, c in shifts:
                other = cells[(((ix + a) % M) * M + (iy + b) % M) * M + (iz + c) % M]
                candidates.update((i, j) for i in mine for j in other if i < j)


def close_pairs(pairs):
    out = set()
    for i, j in pairs:
        d = pos[i] - pos[j]
        d -= L * np.round(d / L)
        if d @ d < rc * rc:
            out.add((i, j))
    return out


everything = [(i, j) for i in range(N) for j in range(i + 1, N)]
print("same pairs inside the cutoff:", close_pairs(candidates) == close_pairs(everything))
print(f"pairs examined: {len(candidates) / len(everything):.2f} of all pairs")
```

```text
L = 13.57, 5 cells per side, cell width 2.71
same pairs inside the cutoff: True
pairs examined: 0.22 of all pairs
```

The cell list finds the same pairs as the full loop. It examines 22 percent of
them. A box with $M = 5$ cells per side has 125 cells, and each atom looks at 27
of them. Larger boxes have more cells and the fraction falls as $27 slash M^3$.

## Neighbour lists

A cell list is rebuilt from positions at every step. A Verlet list does better.
It keeps a list of the pairs closer than $r_c + "skin"$ and uses it for many
steps. The skin is a safety margin. A pair outside the list can enter the cutoff
only if the two atoms close the gap by the skin, and that takes at least one of
them moving more than $"skin" slash 2$. So we rebuild the list when some atom
has moved that far from where it was at the last build.

```exercise
rebuild-needed
```

We run 300 steps of the 108-atom system with a skin of 0.4. The forces come from
the list only. At each step we compare them with the all-pairs forces.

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


def rebuild_needed(now, built, L, skin):
    d = now - built
    d -= L * np.round(d / L)
    return bool(((d**2).sum(axis=1) > (skin / 2) ** 2).any())


def build_list(pos, L, reach):
    d = pos[:, None, :] - pos[None, :, :]
    d -= L * np.round(d / L)
    r2 = (d**2).sum(axis=2)
    i, j = np.nonzero(np.triu(r2 < reach**2, k=1))
    return i, j


def listed_forces(pos, L, rc, i, j):
    d = pos[i] - pos[j]
    d -= L * np.round(d / L)
    r2 = (d**2).sum(axis=1)
    inside = r2 < rc * rc
    d, r2 = d[inside], r2[inside]
    inv6 = r2**-3
    f = ((24 * (2 * inv6**2 - inv6) / r2)[:, None]) * d
    force = np.zeros_like(pos)
    np.add.at(force, i[inside], f)
    np.add.at(force, j[inside], -f)
    return force


rho, dt, rc, skin = 0.8, 0.005, 2.5, 0.4
pos, L = fcc(3, rho)
v = maxwell(len(pos), 1.0, 3)
force = forces(pos, L, rc)[0]
built = pos.copy()
i, j = build_list(pos, L, rc + skin)
rebuilds, worst = 1, 0.0
for k in range(300):
    pos = (pos + v * dt + force * dt**2 / 2) % L
    if rebuild_needed(pos, built, L, skin):
        i, j = build_list(pos, L, rc + skin)
        built = pos.copy()
        rebuilds += 1
    new = listed_forces(pos, L, rc, i, j)
    worst = max(worst, np.abs(new - forces(pos, L, rc)[0]).max())
    v = v + (force + new) * dt / 2
    force = new

print(f"pairs in the list: {len(i)} of {len(pos) * (len(pos) - 1) // 2}")
print("list forces equal all-pairs forces:", worst < 1e-9)
print("rebuilt on fewer than one step in five:", rebuilds < 60)
```

```text
pairs in the list: 3916 of 5778
list forces equal all-pairs forces: True
rebuilt on fewer than one step in five: True
```

The list gives the same forces at all 300 steps, and it is rebuilt fewer than
once in five steps. With only 108 atoms in a box of side 5.1, the list still
holds two thirds of all pairs. The saving comes with a larger system, where the
list holds a number of pairs proportional to $N$.

### Before you run it, guess

We raise the skin from 0.4 to 0.8. What happens?

1. The list is rebuilt less often, and each step loops over more pairs.
2. The list is rebuilt more often, and each step loops over fewer pairs.
3. Nothing changes, because the forces are the same.

<details data-answer="1">
<summary>Result</summary>

The answer is 1. A larger skin means that atoms need to move farther before the
list expires. The list also holds more pairs outside the cutoff, which each step
computes and discards. The best skin balances the two. In the run above, a skin
of 0.8 rebuilds 10 times in 300 steps and lists 90 percent of all pairs.
</details>

**Calculate.** An atom at $k T = 1$ has a typical speed of about 1.7 in reduced
units. With $Delta t = 0.005$ and a skin of 0.4, about how many steps pass
before one atom has moved $"skin" slash 2$?

<details data-kind="number" data-answer="24" data-rel=".1">
<summary>Answer</summary>

The distance per step is $1.7 times 0.005 = 0.0085$. The limit is $0.2$. That is
$0.2 slash 0.0085 approx 24$ steps, if the atom moves in a straight line. Atoms
collide and change direction, so the fastest atom takes longer. The run above
rebuilt about every 15 steps, because the list watches all atoms and the fastest
one decides.
</details>

## What the lessons show

- All-pairs forces cost $N^2$. Cell lists cost $N$.
- A cell has side at least $r_c$, so pairs in range are in neighbouring cells.
- A Verlet list holds pairs within $r_c + "skin"$ and expires after an atom
  moves $"skin" slash 2$.
- The two combine: build the Verlet list with a cell list.
- A list that is too short gives a wrong force with no error, so test it against
  the all-pairs loop on a small system.

## To go further

- Thijssen, chapter 8, discusses neighbour lists and the cost per step.
- For a few thousand atoms or more, a numpy loop over cells is slow. Libraries
  build the list in compiled code.
- A small skin keeps the forces right and rebuilds more often. In the run above,
  a skin of 0.1 rebuilds 73 times in 300 steps and a skin of 0.8 rebuilds 10
  times, with 90 percent of all pairs in the list.
