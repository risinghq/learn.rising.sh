# Quantum: the hydrogen atom

A potential that depends only on the distance $r$ splits into a radial equation.
We solve it with the matrix from the Schrödinger matrix lesson and check against
the Bohr levels.

You need the matrix lesson. We use atomic units, $ħ = m = e = 1$.

## The radial equation

Write $psi = R(r) Y_(l m)$ and set $u = r R$. Then

$$
-1/2 u'' + [l(l+1) / (2 r^2) - 1/r] u = E u
$$

This is a one-dimensional problem on $r > 0$ with $u(0) = 0$. The term $l(l+1)
slash (2 r^2)$ is the centrifugal barrier. The grid starts at $r = h$ and ends
at $r_"max"$.

The probability of finding the electron between $r$ and $r + d r$ is $u^2 d r$.

```exercise
radial-moment
```

## The levels

We build the matrix for $l = 0, 1, 2$ with $h = 0.05$ and $r_"max" = 40$ and
list the lowest levels.

```python playground
import numpy as np

h, rmax = 0.05, 40.0
r = np.arange(h, rmax, h)


def levels(l, count):
    V = l * (l + 1) / (2 * r**2) - 1 / r
    off = -0.5 / h**2 * np.ones(len(r) - 1)
    H = np.diag(1 / h**2 + V) + np.diag(off, 1) + np.diag(off, -1)
    return np.linalg.eigvalsh(H)[:count]


print("  l   n    numeric     exact")
for l, count in [(0, 3), (1, 2), (2, 1)]:
    for i, E in enumerate(levels(l, count)):
        n = i + l + 1
        print(f"  {l}   {n}  {E:9.4f}  {-0.5 / n**2:9.4f}")
```

```text
  l   n    numeric     exact
  0   1    -0.4997    -0.5000
  0   2    -0.1250    -0.1250
  0   3    -0.0556    -0.0556
  1   2    -0.1250    -0.1250
  1   3    -0.0556    -0.0556
  2   3    -0.0556    -0.0556
```

The levels follow $-1 slash (2 n^2)$. They do not depend on $l$: the 2s and 2p
states share one energy, and so do 3s, 3p and 3d. That degeneracy is special to
the $1/r$ potential. The ground state has an error of 0.0003, larger than the
others, because it changes over the shortest distance.

## Sizes

The eigenvectors are the radial functions. We compute $chevron.l r chevron.r$,
$chevron.l r^2 chevron.r$ and $chevron.l 1 slash r chevron.r$ for three states.

```python playground
import numpy as np

h, rmax = 0.05, 40.0
r = np.arange(h, rmax, h)


def states(l, count):
    V = l * (l + 1) / (2 * r**2) - 1 / r
    off = -0.5 / h**2 * np.ones(len(r) - 1)
    H = np.diag(1 / h**2 + V) + np.diag(off, 1) + np.diag(off, -1)
    E, U = np.linalg.eigh(H)
    return U[:, :count]


def moment(u, p):
    return (r**p * u**2).sum() / (u**2).sum()


s = states(0, 2)
p = states(1, 1)
print("state   <r>    <r^2>   <1/r>")
for name, u in [("1s", s[:, 0]), ("2s", s[:, 1]), ("2p", p[:, 0])]:
    print(f"  {name}  {moment(u, 1):6.3f}  {moment(u, 2):6.3f}  {moment(u, -1):6.3f}")
```

```text
state   <r>    <r^2>   <1/r>
  1s   1.501   3.003   0.999
  2s   6.001  42.010   0.250
  2p   5.000  29.995   0.250
```

For 1s, $chevron.l r chevron.r = 1.5$, the Bohr radius times 3/2. The 2s state
sits farther out (6) than the 2p (5), even though they share an energy. The 2s
has a node, and most of its weight lies in the lobe outside it. In all three,
$chevron.l 1 slash r chevron.r = 1 slash n^2$. That is the virial theorem: the
potential energy is $-chevron.l 1 slash r chevron.r = 2 E$.

### Before you run it, guess

We make $r_"max"$ smaller, 10 instead of 40. What happens to the 1s and 3s
levels?

1. Both stay the same.
2. 1s stays and 3s moves up.
3. Both move up by the same amount.

<details data-answer="2">
<summary>Result</summary>

The answer is 2. The 1s function has fallen to zero by $r = 10$. The 3s function
extends far beyond $r = 10$, so the wall squeezes it. With $r_"max" = 10$ the 3s
level rises from $-0.056$ to above zero, and even the 2s level rises from
$-0.125$ to $-0.113$.
</details>

**Calculate.** Use the virial theorem to find the kinetic energy of the 2p
state.

<details data-kind="number" data-answer="0.125" data-rel=".01">
<summary>Answer</summary>

$E = -1/8$ and $V = 2E = -1/4$, so $T = E - V = 1/8$. The kinetic energy equals
minus the total energy.
</details>

## What the lessons show

- Separating the angles turns the 3D problem into a 1D one with a centrifugal
  term.
- The Bohr levels come out of the matrix, with an error of order $h^2$.
- States of different $l$ and equal $n$ share an energy in the $1/r$ potential.
- Expectation values come from sums over $u^2$.
- A box of finite size raises the states that reach the wall.

## To go further

- Landau and Páez, chapter 9, and Thijssen, chapter 3, solve the same radial
  problem.
- The ground state changes fastest near the origin, so it has the largest error.
  A grid in $ln r$ is denser near the origin and does better.
- A potential like the screened Coulomb of a heavier atom breaks the $l$
  degeneracy. Change `-1/r` in the code and see.
