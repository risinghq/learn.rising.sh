# Project: three bodies in a figure eight

Two bound bodies follow ellipses forever. Three bodies have no such simple
formula, and most starting points end in chaos. A few special starts repeat. In
the most famous one, three equal stars chase each other along a figure eight.
You will build a simulator for any number of bodies and find that orbit.

You need the leapfrog loop from the Kepler lesson and to know what a NumPy array
is.

## Every body pulls on every other

With $G = 1$, body $i$ feels the pull of each other body $j$:

$$
arrow(a)_i = sum_(j != i) m_j (arrow(r)_j - arrow(r)_i)/(| arrow(r)_j - arrow(r)_i |^3)
$$

A Python loop over pairs works, but its cost grows with the square of the number
of bodies, and each step runs it again. NumPy computes every pair in one
expression. Keep the positions in an array of shape `(N, 2)`, one row per body.
Indexing with `None` adds an axis, and NumPy broadcasts the subtraction over
every pair:

```python playground
import numpy as np

positions = np.array([[0.0, 0.0], [2.0, 0.0], [0.0, 1.0]])
d = positions[None, :, :] - positions[:, None, :]
print(d.shape)
print(d[0])
r = np.sqrt((d**2).sum(axis=-1))
print(r)
```

```text
(3, 3, 2)
[[0. 0.]
 [2. 0.]
 [0. 1.]]
[[0.         2.         1.        ]
 [2.         0.         2.23606798]
 [1.         2.23606798 0.        ]]
```

`d[i, j]` is the vector from body $i$ to body $j$, and `r[i, j]` its length. Row
0 holds what body 0 sees: itself at distance 0, body 1 two units to the right,
body 2 one unit up.

### Before you divide, guess

The formula divides `d` by `r**3`. What does the diagonal, where $j = i$, give?

1. Zero, since a body does not pull itself.
2. `inf`, since the distance is zero.
3. `nan`, and it spoils the whole sum.
4. A `ZeroDivisionError`.

<details data-answer="3">
<summary>Result</summary>

The third. It is $0 / 0$, which NumPy turns into `nan` with a warning. One `nan`
in a sum makes the whole acceleration `nan`, and the next step spreads it to
every body. The sum must skip $j = i$. Setting the diagonal of `r**3` to
infinity makes those terms exactly zero.

</details>

```exercise
pairwise-gravity
```

**Calculate.** The array `d` has shape `(N, N, 2)` and each number takes 8
bytes. How many terabytes would it need for a galaxy of a million stars?

<details data-kind="number" data-answer="16" data-rel=".1">
<summary>Answer</summary>

$10^6 times 10^6 times 2 times 8 = 1.6 times 10^13$ bytes, or 16 TB. Working
through the array in blocks of rows fixes the memory and leaves $10^12$ pairs to
compute at every step. Galaxy codes reduce the pairs instead: a tree code treats
a distant clump of stars as one heavy star, which brings the cost to about $N
log N$.

</details>

## What the simulation must keep

Three quantities stay fixed for any number of bodies, and each one checks the
simulation.

- **Momentum**, $sum_i m_i arrow(v)_i$. Body $i$ pulls on $j$ as hard as $j$
  pulls on $i$, in the opposite direction, so the forces cancel in the sum.
  Leapfrog keeps it up to rounding.
- **Energy**, the kinetic energy of each body plus the potential energy of each
  pair:

  $$
  E = sum_i inline(1/2) m_i v_i^2 - sum_(i < j) (m_i m_j)/(r_(i j))
  $$

  Leapfrog keeps it within a small error that does not grow.

- **Angular momentum**, the same as for one planet, summed over the bodies.

**Think.** The potential sum runs over $i < j$. What goes wrong if you sum every
entry of the matrix $m_i m_j / r_(i j)$?

<details data-kind="written" data-id="double-count">
<summary>Answer</summary>

Each pair appears twice, as $( i , j )$ and $( j , i )$, so the potential energy
doubles. The diagonal adds $m_i^2 / 0$ as well. Sum the upper triangle, or sum
everything without the diagonal and halve it.

- Each pair appears twice, so the potential doubles.
- The diagonal adds a division by zero.
- Sum the upper triangle, or drop the diagonal and halve.

</details>

```exercise
system-energy
```

## The figure eight

In 2000, Alain Chenciner and Richard Montgomery proved that three equal masses
can share one figure-eight path. Cristopher Moore had found it on a computer
in 1993. Carles Simó computed the precise start below, for $G = m = 1$:

| Body | Position                        | Velocity                          |
| ---- | ------------------------------- | --------------------------------- |
| 1    | $( - 0.97000436 , 0.24308753 )$ | $( 0.46620369 , 0.43236573 )$     |
| 2    | $( 0.97000436 , - 0.24308753 )$ | $( 0.46620369 , 0.43236573 )$     |
| 3    | $( 0 , 0 )$                     | $( - 0.93240737 , - 0.86473146 )$ |

The middle body moves at twice the speed of the others, in the opposite
direction, so the total momentum is zero. After a period $T = 6.32591398$ each
body is back where it started.

### Before you simulate, guess

You integrate one period with 633 steps. Leapfrog lands within $2 times 10^(-
4)$ of the start. How far off does Euler land with the same steps?

1. About the same.
2. Ten times farther.
3. Farther than the size of the orbit.

<details data-answer="3">
<summary>Result</summary>

The third: Euler ends 1.2 away, on an orbit of size 2. Its energy rises by 0.25
in one lap, a fifth of the total. The stars fly apart where leapfrog keeps them
on the eight.

</details>

```exercise
figure-eight
```

## Summary

- NumPy broadcasting computes every pair of bodies at once; the diagonal has to
  be removed.
- Momentum, energy and angular momentum stay fixed for any number of bodies, and
  each one tests the simulation.
- The potential energy counts each pair once.
- Leapfrog closes the figure eight after one period; Euler throws the stars
  apart.
