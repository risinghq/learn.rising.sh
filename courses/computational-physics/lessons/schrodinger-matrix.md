# Quantum: the Schrödinger equation as a matrix

The shooting lessons found one level at a time by guessing an energy and
integrating. Here we find all levels at once. We write the equation on a grid
and diagonalise a matrix.

You need the shooting lesson. There we had $ħ^2 slash 2 m = 1$. Here we use
units where $ħ = m = 1$, so each energy is half as large, and the equation is

$$
-1/2 psi'' + V(x) psi = E psi
$$

## The matrix

On a grid with spacing $h$, the second derivative is $psi'' approx (psi_(i+1) -
2 psi_i + psi_(i-1)) slash h^2$. The equation at point $i$ then couples $psi_i$
to its two neighbours. The coefficients form a tridiagonal matrix $H$. Its
diagonal is $1 slash h^2 + V_i$ and both off-diagonals are $-1 slash (2 h^2)$.
The wave function is zero outside the grid, so the box has hard walls. The
levels are the eigenvalues of $H$.

```exercise
hamiltonian-matrix
```

We build $H$ for the harmonic oscillator, $V = x^2 slash 2$, and compare the
lowest six eigenvalues with the exact $n + 1/2$.

```python playground
import numpy as np


def hamiltonian(V, h):
    n = len(V)
    main = 1 / h**2 + V
    off = -0.5 / h**2 * np.ones(n - 1)
    return np.diag(main) + np.diag(off, 1) + np.diag(off, -1)


def levels(V_of_x, L, h, count):
    x = np.arange(-L + h, L, h)
    E = np.linalg.eigvalsh(hamiltonian(V_of_x(x), h))
    return E[:count]


def oscillator(x):
    return 0.5 * x**2


E = levels(oscillator, 8.0, 0.1, 6)
print(" n   numeric    exact    error")
for n, e in enumerate(E):
    print(f"{n:2d}  {e:8.5f}  {n + 0.5:7.4f}  {e - n - 0.5:+.1e}")
```

```text
 n   numeric    exact    error
 0   0.49969   0.5000  -3.1e-04
 1   1.49844   1.5000  -1.6e-03
 2   2.49593   2.5000  -4.1e-03
 3   3.49217   3.5000  -7.8e-03
 4   4.48715   4.5000  -1.3e-02
 5   5.48087   5.5000  -1.9e-02
```

Every level is below its exact value, and the error grows with $n$. The matrix
method is not variational: the finite difference lowers the kinetic energy of a
wave function that bends quickly, and the upper levels bend most.

## How fast the error falls

The error of the second difference is of order $h^2$. We halve $h$ and watch the
error of the ground state and of the fourth level.

```python playground
import numpy as np


def levels(V_of_x, L, h, count):
    x = np.arange(-L + h, L, h)
    n = len(x)
    off = -0.5 / h**2 * np.ones(n - 1)
    H = np.diag(1 / h**2 + V_of_x(x)) + np.diag(off, 1) + np.diag(off, -1)
    return np.linalg.eigvalsh(H)[:count]


def oscillator(x):
    return 0.5 * x**2


print("    h    E0 error     E3 error")
prev = None
for h in [0.4, 0.2, 0.1, 0.05]:
    E = levels(oscillator, 8.0, h, 4)
    e0, e3 = E[0] - 0.5, E[3] - 3.5
    ratio = "" if prev is None else f"  ratio {prev / e0:.1f}"
    print(f"{h:5.2f}  {e0:+.2e}  {e3:+.2e}{ratio}")
    prev = e0
```

```text
    h    E0 error     E3 error
 0.40  -5.05e-03  -1.30e-01
 0.20  -1.25e-03  -3.15e-02  ratio 4.0
 0.10  -3.13e-04  -7.83e-03  ratio 4.0
 0.05  -7.81e-05  -1.95e-03  ratio 4.0
```

Each halving of $h$ divides the error by 4. That confirms second order. The
excited level has a larger error at every $h$, so a high level needs a finer
grid than a low one.

### Before you run it, guess

With $h = 0.1$ on $[-8, 8]$, how many of the six levels in the first table are
within one percent of the exact value?

1. Two
2. Four
3. All six

<details data-answer="3">
<summary>Result</summary>

The answer is 3. The largest relative error is at $n = 5$: $0.019 slash 5.5$,
which is 0.35 percent. Only levels whose wavelength is a few grid points are far
off, and none of the six is.
</details>

## A double well

A matrix finds levels for any potential. Take $V = V_0 (x^2 slash a^2 - 1)^2$
with $a = 2$ and $V_0 = 4$. It has two wells, one at $x = -2$ and one at $x =
2$. The ground state and the first excited state are a pair: the sum and the
difference of a state in each well.

```python playground
import numpy as np

H_STEP = 0.05


def double_well(x, a=2.0, V0=4.0):
    return V0 * (x**2 / a**2 - 1) ** 2


x = np.arange(-6.0 + H_STEP, 6.0, H_STEP)
off = -0.5 / H_STEP**2 * np.ones(len(x) - 1)
H = np.diag(1 / H_STEP**2 + double_well(x)) + np.diag(off, 1) + np.diag(off, -1)
E, psi = np.linalg.eigh(H)
psi[:, 0] *= np.sign(psi[:, 0].sum())
psi[:, 1] *= np.sign(psi[x < 0, 1].sum())

print("  n      E     gap to next")
for n in (0, 2, 4):
    print(f"{n:3d}  {E[n]:7.4f}  {E[n + 1] - E[n]:8.4f}")

gap = E[1] - E[0]
start = (psi[:, 0] + psi[:, 1]) / np.sqrt(2)
print(f"\nstart in the left well: P(left) = {(start[x < 0] ** 2).sum():.2f}")
for frac in (0.0, 0.5, 1.0):
    t = frac * np.pi / gap
    state = (psi[:, 0] + np.exp(-1j * gap * t) * psi[:, 1]) / np.sqrt(2)
    left = (np.abs(state[x < 0]) ** 2).sum()
    print(f"t = {frac:.1f} pi/gap = {t:6.1f}   P(left) = {left:.2f}")
```

```text
  n      E     gap to next
  0   1.3380    0.0097
  2   3.4884    0.3285
  4   5.1657    1.1911

start in the left well: P(left) = 1.00
t = 0.0 pi/gap =    0.0   P(left) = 1.00
t = 0.5 pi/gap =  161.6   P(left) = 0.50
t = 1.0 pi/gap =  323.2   P(left) = 0.00
```

The first two levels are split by 0.0097, much less than the 0.33 that splits
the next two. A particle that starts in the left well is a mix of those two
levels. They differ in phase by $(E_1 - E_0) t$, and when that reaches $pi$ the
particle is in the right well. We find it there after $pi slash "gap"$. The code
shows the tunnelling time of this well: about 323 time units to cross from left
to right.

**Calculate.** The ground-state energy of this well is 1.338 and the barrier top
is $V_0 = 4$. Does a classical particle with that energy cross?

<details data-kind="written" data-id="classical-crossing">
<summary>Answer</summary>

No. It has less than the 4 needed to climb over the barrier. Only tunnelling
takes it across, and the long crossing time is the price.

- No, the energy 1.338 is below the barrier top 4.
- A classical particle cannot climb the barrier.
- Only tunnelling takes it across, and that is slow.

</details>

## What the lessons show

- A tridiagonal matrix gives every level at once.
- The error falls as $h^2$, and it is larger for higher levels.
- Eigenvalues sit below the exact ones, because the finite difference is not
  variational.
- A double well gives a close pair of levels, and the gap sets the tunnelling
  time $pi slash "gap"$.
- The sign of an eigenvector is arbitrary. Fix it before you compare or print.

## To go further

- Landau and Páez, chapter 9, solves the same problem by shooting and by a
  matrix.
- Thijssen, chapter 3, has the matrix methods for the Schrödinger equation.
- A dense matrix of 1600 points is fine. For $10^5$ points, use a sparse
  eigenvalue solver that finds the lowest few levels.
