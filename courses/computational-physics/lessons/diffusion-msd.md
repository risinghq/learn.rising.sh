# Diffusion

A liquid atom does not sit still. It moves, bumps into neighbours and drifts
away from where it started. The diffusion constant $D$ says how fast. We measure
it two ways from the same run, and the two agree.

You need the periodic box lesson and the thermostat lesson. This lesson uses
saved frames of the 108-atom liquid at $rho = 0.8$ and $T = 1$.

## Unwrap the path

The box wraps an atom that leaves through one wall back in through the other.
Its position jumps by $L$. For diffusion we want the distance it has really
travelled, so we undo the wrapping. Between two saved frames an atom moves far
less than $L slash 2$, so each step is the minimum image of the difference. We
add the steps up.

```exercise
unwrap-path
```

## Einstein: the mean squared displacement

A random walker moves away as the square root of the time. Its squared distance
grows in proportion to $t$. For a liquid in three dimensions,

$$ chevron.l |bold(r)(t) - bold(r)(0)|^2 chevron.r = 6 D t $$

for times longer than a few collisions. The average runs over atoms and over
every starting frame. A pair of frames $k$ apart is one sample.

```exercise
path-msd
```

We run 300 thermostatted steps, then 1200 steps at constant energy and save
every fifth frame. We compute the mean squared displacement of the wrapped
positions and of the unwrapped ones.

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


def unwrap_path(frames, L):
    steps = np.diff(frames, axis=0)
    steps -= L * np.round(steps / L)
    return np.concatenate([frames[:1], frames[:1] + np.cumsum(steps, axis=0)])


def msd(path, max_lag):
    out = [0.0]
    for k in range(1, max_lag + 1):
        out.append(((path[k:] - path[:-k]) ** 2).sum(axis=2).mean())
    return np.array(out)


def vacf(vel, max_lag):
    n = len(vel)
    return np.array([(vel[: n - k] * vel[k:]).sum(axis=2).mean() for k in range(max_lag + 1)])


rho, dt, rc, every = 0.8, 0.005, 2.5, 5
pos, L = fcc(3, rho)
v = maxwell(len(pos), 2.0, 5)
force = forces(pos, L, rc)[0]
for k in range(300):
    pos, v, force, _, _ = step(pos, v, force, dt, L, rc)
    if k % 10 == 9:
        v *= math.sqrt(1.0 / temperature(v))

frames, vels = [pos.copy()], [v.copy()]
for k in range(1200):
    pos, v, force, _, _ = step(pos, v, force, dt, L, rc)
    if k % every == every - 1:
        frames.append(pos.copy())
        vels.append(v.copy())
frames, vels = np.array(frames), np.array(vels)
h = dt * every

wrapped = msd(frames, 100)
free = msd(unwrap_path(frames, L), 100)
print("   t   wrapped  unwrapped")
for k in (20, 40, 60, 100):
    print(f"{k * h:4.1f}   {wrapped[k]:6.2f}   {free[k]:6.2f}")

t = h * np.arange(101)
slope = np.polyfit(t[20:], free[20:], 1)[0]
print(f"D from the MSD slope: {slope / 6:.2f}")

c = vacf(vels, 100)
running = np.cumsum((c[:-1] + c[1:]) / 2 * h) / 3
print(f"D from the VACF at t = 1: {running[39]:.2f}")
```

```text
   t   wrapped  unwrapped
 0.5     2.69     0.19
 1.0     3.58     0.37
 1.5     4.42     0.54
 2.5     5.67     0.89
D from the MSD slope: 0.06
D from the VACF at t = 1: 0.06
```

The wrapped positions stop at the size of the box. They cannot leave it. The
unwrapped distance keeps growing in proportion to $t$, and the slope gives $D$
close to 0.06 in reduced units.

### Before you run it, guess

At very short times, before the first collision, an atom moves in a straight
line at its speed. How does the mean squared displacement grow there?

1. In proportion to $t$, like a random walker.
2. In proportion to $t^2$.
3. It stays at zero until the first collision.

<details data-answer="2">
<summary>Result</summary>

The answer is 2. A free atom has $|bold(r)(t) - bold(r)(0)| = v t$, so the
squared distance is $v^2 t^2$, with $chevron.l v^2 chevron.r = 3 k T$. After a
few collisions the direction is lost and the growth turns into the straight line
$6 D t$. That is why the fit uses lags from $t = 0.5$ on.
</details>

## Green and Kubo: the velocity autocorrelation

The second route does not need the positions. If an atom keeps its velocity for
a while, it travels far. The velocity autocorrelation function

$$ C(t) = chevron.l bold(v)(0) dot bold(v)(t) chevron.r $$

measures how long. It starts at $3 k T$ and falls to zero as collisions turn the
velocity. The diffusion constant is its integral,

$$ D = 1/3 integral_0^infinity C(t) d t. $$

The two formulas agree because $|bold(r)(t) - bold(r)(0)|^2$ is a double
integral of $C$. The slope of that double integral is the single integral.

```exercise
vacf
```

The script above computes both. It integrates $C$ with the trapezoid rule up to
$t = 1$.

## Where the two routes differ

Both routes need many samples. At long lags there are few frames left to average
over, so the curve gets noisy. The integral of $C$ adds up that noise, and it
can drift up or down at late times. The mean squared displacement averages the
noise too, but its slope changes only slowly. In practice we read $D$ from the
plateau of both and check that they agree.

**Calculate.** The mean squared displacement is 0.37 at $t = 1.0$. What is $D$
from $chevron.l r^2 chevron.r = 6 D t$?

<details data-kind="number" data-answer="0.062" data-rel=".03">
<summary>Answer</summary>

$D = 0.37 slash (6 times 1.0) = 0.062$. This matches the integral of $C$ up to
$t = 1$.
</details>

## What the table shows

- Unwrap the path before you measure a distance. The wrapped positions stop at
  the box size.
- The mean squared displacement is $6 D t$ at long times and $v^2 t^2$ at short
  times.
- The velocity autocorrelation integrates to $3 D$.
- Both routes give $D approx 0.06$ at $rho = 0.8$, $T = 1$.
- Average over all origins. A single start frame is too noisy.

## To go further

- Thijssen, chapter 8, derives the diffusion constant from both routes.
- Gases have a large $D$ and a long-lived $C(t)$. Dense liquids have a small
  $D$, and $C(t)$ goes negative: an atom hits the cage of its neighbours and
  bounces back.
- With 108 atoms, $D$ also depends on the box size. Production runs check a
  larger system.
