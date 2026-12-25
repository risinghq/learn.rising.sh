# The heat equation: marching in time

Pour hot water into one end of a cold rod and the heat spreads along it. The
temperature $T(x, t)$ depends on place and time. We know it at $t = 0$ and we
step forward. The step looks easy. It is also where most simulations go wrong,
because a step that is too big does not give a poor answer. It gives a nonsense
one that grows without limit.

You need the Laplace lesson, or at least the idea of replacing a derivative with
a difference.

## One step in time

The heat equation says that heat flows from hot to cold at a rate that depends
on the curvature of the temperature:

$$
(partial T) / (partial t) = K / (C rho) (partial^2 T) / (partial x^2)
$$

Here $K$ is the thermal conductivity, $C$ the specific heat and $rho$ the
density. Use a forward difference in time and a central difference in space.
This is the forward-time, centred-space scheme, or FTCS:

$$
T_(i,t+1) = T_(i,t) + eta (T_(i+1,t) + T_(i-1,t) - 2 T_(i,t))
$$

with the single number

$$
eta = (K Delta t) / (C rho Delta x^2)
$$

Each new point is its old value plus $eta$ times the curvature there. The step
$Delta t$ and the grid spacing $Delta x$ enter only through $eta$. A rod with
fixed-temperature ends needs no other rule.

```python playground
def ftcs(temps, eta):
    new = temps[:]
    for i in range(1, len(temps) - 1):
        new[i] = temps[i] + eta * (temps[i + 1] + temps[i - 1] - 2 * temps[i])
    return new


for eta in [0.25, 0.5, 0.6]:
    temps = [0.0] * 21
    temps[10] = 100.0
    for step in range(40):
        temps = ftcs(temps, eta)
    print(f"eta {eta}: largest size {max(abs(t) for t in temps):.3g}, total {sum(temps):.3g}")
```

```text
eta 0.25: largest size 8.89, total 94.9
eta 0.5: largest size 12.4, total 76.5
eta 0.6: largest size 4.72e+06, total -3.27e+05
```

## Why 1/2

At $eta = 0.25$ the spike spreads out smoothly and the total heat shrinks only
because it leaks out of the cold ends. At $eta = 0.5$ the rod still obeys the
rules, but a zigzag lingers. At $eta = 0.6$ the numbers reach millions. The
answer should be at most 100.

To see why, follow one smooth wave. Write the temperature as a sum of waves
$e^(i k x)$ and watch one of them. After a step it is multiplied by a number

$$
xi(k) = 1 + 2 eta (cos(k Delta x) - 1)
$$

It decays when $|xi| <= 1$. The cosine runs from $-1$ to 1, so the worst wave,
the zigzag where $cos = -1$, has $xi = 1 - 4 eta$. This falls below $-1$ when
$eta > 1/2$. That wave then grows by the same factor at every step, no matter
how small the error that seeded it. At $eta = 0.6$ the factor is 1.4. This is
von Neumann stability analysis.

```python playground
from math import cos, pi

for eta in [0.25, 0.5, 0.6, 1.0]:
    worst = max(abs(1 + 2 * eta * (cos(k * pi / 20) - 1)) for k in range(21))
    print(f"eta {eta}: largest |amplification| {worst:.3f}")
```

```text
eta 0.25: largest |amplification| 1.000
eta 0.5: largest |amplification| 1.000
eta 0.6: largest |amplification| 1.400
eta 1.0: largest |amplification| 3.000
```

The largest amplification stays at 1 up to $eta = 0.5$ and passes it just after.
At $eta = 1$ the zigzag triples every step.

The limit is hard on the budget. Halve the grid spacing, to get twice the
resolution, and $Delta t$ must fall by four. Eight times the work.

Move the sliders. The orange curve is the forward step and the blue curve is the
Crank-Nicolson method from the next section.

```figure
heat-methods
```

## Crank-Nicolson: stable for any step

The forward step evaluates the curvature at the old time. An alternative
averages the curvature over the old and the new time. The new values appear on
both sides, so you solve a set of linear equations at each step:

$$
-eta/2 T_(i-1,t+1) + (1 + eta) T_(i,t+1) - eta/2 T_(i+1,t+1)
= eta/2 T_(i-1,t) + (1 - eta) T_(i,t) + eta/2 T_(i+1,t)
$$

The matrix is tridiagonal, so the solve is cheap. A solver like numpy's does the
job in the code below. This is Crank-Nicolson. Its amplification factor is

$$
xi(k) = (1 - eta (1 - cos(k Delta x))) / (1 + eta (1 - cos(k Delta x)))
$$

which never exceeds 1 in size, for any $eta$.

```python playground
import numpy as np


def crank_nicolson_step(temps, eta):
    size = len(temps)
    left = np.zeros((size, size))
    right = np.zeros((size, size))
    for i in range(1, size - 1):
        left[i, i - 1] = left[i, i + 1] = -eta / 2
        left[i, i] = 1 + eta
        right[i, i - 1] = right[i, i + 1] = eta / 2
        right[i, i] = 1 - eta
    left[0, 0] = left[-1, -1] = right[0, 0] = right[-1, -1] = 1
    return list(np.linalg.solve(left, right @ np.array(temps)))


def ftcs(temps, eta):
    new = temps[:]
    for i in range(1, len(temps) - 1):
        new[i] = temps[i] + eta * (temps[i + 1] + temps[i - 1] - 2 * temps[i])
    return new


for eta in [0.4, 5.0]:
    explicit = [0.0] * 21
    explicit[10] = 100.0
    implicit = explicit[:]
    for step in range(30):
        explicit = ftcs(explicit, eta)
        implicit = crank_nicolson_step(implicit, eta)
    print(
        f"eta {eta}: FTCS max {max(abs(t) for t in explicit):.3g}, Crank-Nicolson max {max(abs(t) for t in implicit):.3g}"
    )
```

```text
eta 0.4: FTCS max 8.08, Crank-Nicolson max 8.18
eta 5.0: FTCS max 2.3e+39, Crank-Nicolson max 0.3
```

At $eta = 0.4$ both methods nearly agree. At $eta = 5$ the forward step reaches
$10^39$, while Crank-Nicolson stays below the initial spike.

Stable does not mean accurate. At large $eta$ the Crank-Nicolson answer
oscillates around the right one, with slowly decaying ripples. It is still
useful, because it stays bounded, and a smaller step removes the ripples.

**Think.** Crank-Nicolson solves a set of equations at every step, so each step
costs more than a forward step. When is it still the cheaper method?

<details data-kind="written" data-id="implicit-worth">
<summary>Answer</summary>

When the grid is fine and you want the slow, late part of the cooling. The
forward step is held to $Delta t prop Delta x^2$ by a zigzag that dies early and
that you do not care about. Crank-Nicolson can take steps that follow the slow
change instead. A tridiagonal solve costs only a few times more than a forward
step, so a step ten times longer already wins. If you need the first fast
moments in detail, you need small steps anyway, and the forward step is simpler.

- It wins when the stability limit is much smaller than the step you need.
- That happens on a fine grid and at late times.
- A tridiagonal solve costs only a few times a forward step.

</details>

## Your turn

**Calculate.** A rod holds $[0, 0, 100, 0, 0]$ with both ends fixed at 0. What
is the middle point after one forward step with $eta = 0.25$?

<details data-kind="number" data-answer="50" data-rel=".01">
<summary>Answer</summary>

The curvature is $0 + 0 - 200 = -200$. The new value is $100 + 0.25 times
(-200) = 50$. The neighbours each receive 25.

</details>

Write the forward step, the stability test and the implicit step.

```exercise
heat-step
ftcs-stable
crank-nicolson
```

## Summary

- The heat equation steps forward with $eta = K Delta t / (C rho Delta x^2)$.
- The forward step is stable only when $eta <= 1/2$. Past it, one zigzag wave
  grows at every step.
- Halving $Delta x$ costs a factor of 8 in work.
- Crank-Nicolson averages old and new time, solves a tridiagonal system, and
  stays bounded for any $eta$.
- Bounded is not exact. Large steps leave ripples.

## To go further

Landau, Páez and Bordeianu, chapter 20, apply both methods to a heated metal
bar, compare with the analytic series and solve the tridiagonal system of
Crank-Nicolson step by step.
