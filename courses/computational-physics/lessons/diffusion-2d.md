# Diffusion in two dimensions

The heat lesson solved one rod. A plate has two directions, and the scheme
changes in one number: the stability limit halves. This lesson finds that limit,
checks the spread of a hot spot against theory, and shows why a second dimension
thins the peak faster.

You need the heat lesson and its stability limit.

## The five-point step

In two dimensions the diffusion equation is

$$
(partial u) / (partial t) = D ((partial^2 u) / (partial x^2) + (partial^2 u) / (partial y^2))
$$

We put $u$ on a square grid with spacing $Delta x$ and set $r = D Delta t /
Delta x^2$. The explicit step adds $r$ times the sum of the four neighbours
minus four times the cell:

$$
u_(i j)^(n+1) = u_(i j)^n + r (u_(i-1, j) + u_(i+1, j) + u_(i, j-1) + u_(i, j+1) - 4 u_(i j))
$$

Each cell keeps $1 - 4 r$ of itself and hands $r$ to each neighbour. The step is
a weighted average only while $1 - 4 r >= 0$. That gives $r <= 1/4$, half the
one-dimensional limit of $1/2$.

```exercise
diffusion-2d
```

### Before you run it, guess

We start a 40 by 40 periodic grid from random noise and run 400 steps at six
values of $r$. Where does the scheme fail?

1. At $r = 0.5$, as in one dimension.
2. At $r = 0.25$, the edge of the average.
3. Just above $r = 0.25$.

<details data-answer="3">
<summary>Result</summary>

Option 3. At 0.25 the centre weight is exactly zero and the scheme still holds.
At 0.26 the checkerboard mode grows by a factor $|1 - 8 r|$ each step, which is
1.08, and 400 steps turn that into a blow-up. The 1-D limit does not carry over.

</details>

```python playground
import numpy as np

N = 40
rng = np.random.default_rng(3)
start = rng.uniform(-1, 1, (N, N))


def step(u, r):
    return u + r * (
        np.roll(u, 1, 0) + np.roll(u, -1, 0) + np.roll(u, 1, 1) + np.roll(u, -1, 1) - 4 * u
    )


print(f"{'r = D dt / dx^2':>16} {'largest |u| after 400 steps':>28}")
for r in (0.10, 0.24, 0.25, 0.26, 0.30, 0.40):
    u = start.copy()
    for _ in range(400):
        u = step(u, r)
    peak = np.abs(u).max()
    shown = f"{peak:.3g}" if peak < 1e6 else "blows up"
    print(f"{r:16.2f} {shown:>28}")
```

```text
 r = D dt / dx^2  largest |u| after 400 steps
            0.10                       0.0333
            0.24                      0.00891
            0.25                      0.00984
            0.26                     blows up
            0.30                     blows up
            0.40                     blows up
```

**Calculate.** In $d$ dimensions the cell keeps $1 - 2 d r$ of itself. What is
the largest $r$ in three dimensions?

<details data-kind="number" data-answer="0.16667" data-rel=".01">
<summary>Answer</summary>

$1 - 6 r >= 0$ gives $r <= 1/6$. Each added dimension makes the time step
smaller for the same grid.

</details>

## A hot spot spreads as a Gaussian

A point of heat on an infinite plate becomes a Gaussian. Its variance along each
axis grows as $sigma^2 = sigma_0^2 + 2 D t$. We start a Gaussian of width 6 on a
201 by 201 grid and measure the variance along $x$.

```python playground
import numpy as np

N, D, dx = 201, 1.0, 1.0
sigma0 = 6.0
r = 0.2
dt = r * dx**2 / D
x = (np.arange(N) - N // 2) * dx
X, Y = np.meshgrid(x, x, indexing="ij")
u = np.exp(-(X**2 + Y**2) / (2 * sigma0**2))


def step(u):
    return u + r * (
        np.roll(u, 1, 0) + np.roll(u, -1, 0) + np.roll(u, 1, 1) + np.roll(u, -1, 1) - 4 * u
    )


def variance_x(u):
    weight = u.sum(axis=1)
    return (x**2 * weight).sum() / weight.sum()


print(f"{'time':>6} {'measured variance':>18} {'sigma0^2 + 2 D t':>17}")
steps_done = 0
for target in (0, 100, 200, 400):
    while steps_done < target:
        u = step(u)
        steps_done += 1
    t = steps_done * dt
    print(f"{t:6.0f} {variance_x(u):18.3f} {sigma0**2 + 2 * D * t:17.3f}")
```

```text
  time  measured variance  sigma0^2 + 2 D t
     0             36.000            36.000
    20             76.000            76.000
    40            116.000           116.000
    80            196.000           196.000
```

The variance grows by exactly $2 D t$ each time. The explicit step has this
property built in: one step adds $2 r$ to the variance of every axis, and $2 r =
2 D Delta t / Delta x^2$ is the same quantity in grid units.

## Why a plate cools faster than a rod

The exact solution for a point source in $d$ dimensions is a Gaussian whose peak
falls as $(4 pi D t)^(-d/2)$. A rod loses height as $t^(-1/2)$. A plate loses it
as $t^(-1)$. The second dimension gives the heat another direction to escape. We
start a unit of heat in one cell and track the peak.

```python playground
import numpy as np

D, dx, r = 1.0, 1.0, 0.2
dt = r * dx**2 / D


def peak_times_t(dim, steps_list):
    n = 301
    shape = (n,) * dim
    u = np.zeros(shape)
    u[(n // 2,) * dim] = 1.0
    out = []
    done = 0
    for target in steps_list:
        while done < target:
            total = -2 * dim * u
            for axis in range(dim):
                total = total + np.roll(u, 1, axis) + np.roll(u, -1, axis)
            u = u + r * total
            done += 1
        out.append(u.max() / dx**dim)
    return out


steps_list = (50, 100, 200, 400)
one = peak_times_t(1, steps_list)
two = peak_times_t(2, steps_list)
print(f"{'time':>6} {'1-D peak * sqrt(t)':>20} {'2-D peak * t':>14}")
for s, a, b in zip(steps_list, one, two):
    t = s * dt
    print(f"{t:6.0f} {a * np.sqrt(t):20.3f} {b * t:14.3f}")
print(f"{'exact':>6} {1 / np.sqrt(4 * np.pi * D):20.3f} {1 / (4 * np.pi * D):14.3f}")
```

```text
  time   1-D peak * sqrt(t)   2-D peak * t
    10                0.282          0.079
    20                0.282          0.079
    40                0.282          0.079
    80                0.282          0.080
 exact                0.282          0.080
```

The scaled peaks stay constant: $0.282 = 1 / sqrt(4 pi)$ for the rod, and
$0.080 = 1 / (4 pi)$ for the plate. The grid reproduces the power law with no
fitting.

## What the tables show

- The explicit step is stable for $r <= 1/(2d)$ in $d$ dimensions: 1/4 in two.
- The scheme conserves the total on a periodic grid.
- The variance of a hot spot grows by $2 D t$ along each axis.
- A point source falls as $t^(-d/2)$, so a plate cools faster than a rod.
