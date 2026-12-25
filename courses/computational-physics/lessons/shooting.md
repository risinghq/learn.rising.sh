# Quantum: shooting for energy levels

A quantum particle has no path. It has a wave function $psi(x)$, and the
Schrödinger equation fixes its shape. In one dimension, in units where $ħ^2 / (2
m) = 1$, it reads

$$
psi''(x) = -(E - V(x)) psi(x)
$$

This is an ODE we know how to solve. What is new is that $E$ is not given. A
solution exists for every $E$, but only some of them stay finite where the
particle is confined. Those $E$ are the energy levels. This lesson finds them by
guessing $E$, integrating, and correcting the guess.

You need the Fourier lesson for the ideas of waves and modes.

## A particle in a box

Take a box of width 1 with infinitely hard walls. Inside, $V = 0$, so $psi'' =
-E psi$. The wave function must vanish at both walls. Start at the left wall
with $psi(0) = 0$ and a small slope, and integrate to the right. For most $E$,
the wave does not return to zero at $x = 1$.

The equation has no first derivative, so there is a better method than
Runge-Kutta. Write $k^2(x) = E - V(x)$ and $c = h^2 / 12$. The Numerov method
steps forward with

$$
psi_(n+1) (1 + c k^2_(n+1)) = 2 psi_n (1 - 5 c k^2_n) - psi_(n-1) (1 + c k^2_(n-1))
$$

Its error per step is of order $h^6$, and it needs only $k^2$ on the grid, not
the derivative of $psi$.

```exercise
numerov-step
```

## Shooting

Integrate the box for a few values of $E$ and print the wave at the right wall:

```python playground
import numpy as np


def numerov(k2, h, psi0, psi1):
    psi = [psi0, psi1]
    for n in range(1, len(k2) - 1):
        c = h * h / 12
        nxt = (2 * psi[n] * (1 - 5 * c * k2[n]) - psi[n - 1] * (1 + c * k2[n - 1])) / (
            1 + c * k2[n + 1]
        )
        psi.append(nxt)
    return np.array(psi)


x = np.linspace(0, 1, 201)
h = x[1] - x[0]
for E in [5.0, 9.0, np.pi**2, 12.0, 30.0, 4 * np.pi**2]:
    psi = numerov(np.full(len(x), E), h, 0.0, h)
    print(f"E = {E:8.4f}   psi(1) = {psi[-1]:10.2e}")
```

```text
E =   5.0000   psi(1) =   3.52e-01
E =   9.0000   psi(1) =   4.70e-02
E =   9.8696   psi(1) =  -1.26e-10
E =  12.0000   psi(1) =  -9.15e-02
E =  30.0000   psi(1) =  -1.32e-01
E =  39.4784   psi(1) =   2.03e-09
```

The value at $x = 1$ changes sign between $E = 9$ and $E = 12$. At $E = pi^2
approx 9.8696$ it is zero, and so it is at $4 pi^2$. These are the exact levels
$E_n = (n pi)^2$ of the box. The mismatch $psi(1)$ is a function of $E$ alone,
and the levels are its roots.

```figure
shooting-viewer
```

## Finding the roots

We scan $E$ on a coarse grid. Where the mismatch changes sign, a root is between
the two points, and bisection closes in on it: halve the interval, keep the half
where the sign still changes, and repeat.

```exercise
find-root
```

```python playground
import numpy as np


def numerov(k2, h, psi0, psi1):
    psi = [psi0, psi1]
    for n in range(1, len(k2) - 1):
        c = h * h / 12
        nxt = (2 * psi[n] * (1 - 5 * c * k2[n]) - psi[n - 1] * (1 + c * k2[n - 1])) / (
            1 + c * k2[n + 1]
        )
        psi.append(nxt)
    return np.array(psi)


def mismatch(E, n=201):
    x = np.linspace(0, 1, n)
    h = x[1] - x[0]
    return numerov(np.full(n, E), h, 0.0, h)[-1]


def bisect(f, lo, hi, tol=1e-10):
    f_lo = f(lo)
    while hi - lo > tol:
        mid = (lo + hi) / 2
        if f(mid) * f_lo > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


levels = []
grid = np.arange(1.0, 120.0, 1.0)
for lo, hi in zip(grid[:-1], grid[1:]):
    if mismatch(lo) * mismatch(hi) < 0:
        levels.append(bisect(mismatch, lo, hi))

for n, E in enumerate(levels, start=1):
    exact = (n * np.pi) ** 2
    print(f"n = {n}   E = {E:9.4f}   exact = {exact:9.4f}   error = {E - exact:+.1e}")
```

```text
n = 1   E =    9.8696   exact =    9.8696   error = -2.5e-09
n = 2   E =   39.4784   exact =   39.4784   error = -1.6e-07
n = 3   E =   88.8264   exact =   88.8264   error = -1.8e-06
```

The first three levels match $(n pi)^2$ to better than $10^(-5)$ with only 200
steps. Bisection gains one binary digit per step, so $10^(-10)$ costs about 35
evaluations of the mismatch.

**Calculate.** With 25 steps across the box, the error of $E_3$ is $-7.5 times
10^(-3)$. With 50 steps it is $-4.7 times 10^(-4)$, and with 100 steps $-2.9
times 10^(-5)$. What is the order of the method over the whole box?

<details data-kind="number" data-answer="4" data-abs=".1">
<summary>Answer</summary>

Halving $h$ divides the error by 16, which is $2^4$, so the order is 4. The
error per step is of order $h^6$. An equation with a second derivative loses two
powers on the way from one step to the whole range, not one: an early error in
$psi$ also tilts everything after it.

</details>

## Summary

- The Schrödinger equation is an ODE, but $E$ is unknown. The levels are the
  values of $E$ for which the boundary condition holds at the far end.
- Numerov's method integrates $psi'' = -k^2 psi$ with error $h^6$ per step.
- Scan for a sign change of the mismatch, then bisect.

## To go further

Landau, Páez and Bordeianu, _Computational Physics_, chapter 9 (ODE
applications; eigenvalues), treats the same problem with Numerov and
Runge-Kutta. Thijssen, _Computational Physics_, covers the Numerov scheme with a
radial atom.
