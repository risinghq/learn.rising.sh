# Quantum: the finite well

The box had walls of infinite height. A real well is finite. The wave leaks into
the wall and falls off there like $e^(-kappa x)$, so the particle can be found
where classical physics forbids it. The energy levels change, and the counting
of them is new: a finite well holds only a few.

You need the shooting lesson.

## The potential and its parity

Let the well have depth $V_0$ and half-width $a$, centred on $x = 0$:

$$
V(x) = cases(-V_0 quad & |x| < a, 0 quad & |x| > a)
$$

The potential is even, so every solution is even or odd. That lets us integrate
only the right half, from $x = 0$:

- even: $psi(0) = 1$ and $psi'(0) = 0$;
- odd: $psi(0) = 0$ and $psi'(0) = 1$.

Bound states have $E < 0$. Far out, the wave must decay. Integrate to $x_"max"$
and take $psi(x_"max")$ as the mismatch. It is huge for a wrong $E$, since the
growing solution $e^(kappa x)$ dominates, and it changes sign at a level.

## A step on the grid

The potential jumps at $x = a$. If a grid point sits exactly on the edge, it
belongs to neither side, and picking one shifts the edge by half a step. The
levels then drift by an amount of order $h$, much worse than the $h^4$ the
method promises. The fix is to give the grid point on the edge the average
potential, $-V_0 / 2$. The edge then sits where it should.

```python playground
import numpy as np

V0, A, XMAX, H = 25.0, 1.0, 8.0, 0.005


def numerov(k2, h, psi0, psi1):
    psi = [psi0, psi1]
    for n in range(1, len(k2) - 1):
        c = h * h / 12
        nxt = (2 * psi[n] * (1 - 5 * c * k2[n]) - psi[n - 1] * (1 + c * k2[n - 1])) / (
            1 + c * k2[n + 1]
        )
        psi.append(nxt)
    return np.array(psi)


x = np.arange(0, XMAX + H / 2, H)
V = np.where(x < A - H / 2, -V0, np.where(x > A + H / 2, 0.0, -V0 / 2))


def shoot(E, parity):
    k2 = E - V
    if parity == "even":
        psi0, psi1 = 1.0, 1 - k2[0] * H**2 / 2
    else:
        psi0, psi1 = 0.0, H
    return numerov(k2, H, psi0, psi1)


def bisect(f, lo, hi, tol=1e-10):
    f_lo = f(lo)
    while hi - lo > tol:
        mid = (lo + hi) / 2
        if f(mid) * f_lo > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def exact(E, parity):
    k, kap = np.sqrt(E + V0), np.sqrt(-E)
    return k * np.tan(k * A) - kap if parity == "even" else k / np.tan(k * A) + kap


levels = []
grid = np.arange(-V0 + 0.01, -0.01, 0.1)
for parity in ["even", "odd"]:
    f = lambda E: shoot(E, parity)[-1]
    for lo, hi in zip(grid[:-1], grid[1:]):
        if f(lo) * f(hi) < 0:
            levels.append((bisect(f, lo, hi), parity))
levels.sort()
for E, p in levels:
    psi = shoot(E, p)
    cut = psi[: int(3 / H) + 1]
    nodes = int(np.sum(cut[:-1] * cut[1:] < 0))
    print(f"{E:9.5f} {p:5s} {nodes} {exact(E, p):+.5f}")
```

```text
-23.29316 even  0 +0.00050
-18.26194 odd   0 -0.00044
-10.27355 even  1 +0.00033
 -0.92817 odd   1 -0.00010
```

The columns are the energy, the parity, the number of nodes at $x > 0$, and the
residual of the exact condition. For the even states it is $k tan(k a) - kappa$,
and for the odd states $k / tan(k a) + kappa$, with $k = sqrt(E + V_0)$ and
$kappa = sqrt(-E)$. A residual near zero says that the shooting level satisfies
the textbook equation.

## Counting nodes

The ground state has no node. Each level above it gains one, counted over the
whole line: an even state has twice the nodes of its right half, and an odd
state has one more at $x = 0$. The four levels have 0, 1, 2 and 3. The node
count is a check that we found the level we think we found, and it catches a
missed level that a clean bisection would hide.

```exercise
count-nodes
```

```figure
well-levels
```

The well above has four levels. The number of levels is the smallest integer
above $z / (pi / 2)$, with $z = a sqrt(V_0)$. Make the well shallower with the
slider and the highest level disappears into the continuum. A one-dimensional
well always keeps at least one level, however shallow.

**Calculate.** With $a = 1$, how deep must the well be before a fifth level
appears?

<details data-kind="number" data-answer="39.5" data-rel=".01">
<summary>Answer</summary>

A fifth level needs $z / (pi / 2) > 4$, so $z > 2 pi$ and $V_0 > 4 pi^2 approx
39.5$. The new level is born at $E = 0$ and sinks as the well deepens. Just
after it appears its wave reaches far outside the well, so a grid that ends at
$x = 8$ would place it badly or miss it.

</details>

## Summary

- A finite well gives a few levels and a wave that leaks into the wall.
- Use the parity of an even potential to integrate half the line.
- Put the average potential on a grid point at a discontinuity.
- The number of nodes labels the level.

## To go further

Landau, Páez and Bordeianu, chapter 9, solves the same square well by Numerov
with a bisection on the matching of the logarithmic derivative. Compare it with
the end-point mismatch used here.
