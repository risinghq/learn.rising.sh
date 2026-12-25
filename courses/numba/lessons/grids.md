# When each point stops on its own

NumPy is fast when the same operation applies to every element. Some work fits
that badly: each element needs a different number of steps, or a step depends on
the one before. This lesson fills a grid where each point stops at its own time,
and compares Numba with the NumPy way to write it.

## A grid of points

Two 1D arrays describe a grid: `re` holds the column coordinates and `im` the
row coordinates. Nested loops visit every point, rows outside and columns
inside, so the loop writes the result in the order NumPy stores it:

```python
import numpy as np
from numba import njit


@njit
def distance(re, im):
    result = np.empty((len(im), len(re)))
    for row in range(len(im)):
        for col in range(len(re)):
            result[row, col] = abs(complex(re[col], im[row]))
    return result


print(distance(np.array([0.0, 3.0]), np.array([0.0, 4.0])))
```

It prints a 2 by 2 grid whose last entry is `5.0`, the distance of $3 + 4 i$
from the origin. Numba compiles complex numbers as well as real ones.

## Count the steps to escape

The Mandelbrot iteration starts from $z = 0$ and repeats $z <- z^2 + c$. Some
points run away past $| z | = 2$ in a step or two; others never do.

Guess first. Take $c = 1$. At which step does $| z |$ first pass 2?

1. It never does.
2. The second.
3. The third.

<details data-answer="3">
<summary>Result</summary>

The third. $z$ goes 1, 2, 5. At the second step $| z |$ is exactly 2, which is
not past 2.

</details>

A loop stops each point as soon as it escapes:

```python
@njit
def steps(c, limit):
    z = 0j
    for n in range(1, limit + 1):
        z = z * z + c
        if abs(z) > 2.0:
            return n
    return limit


print(steps(1.0 + 0j, 50), steps(-1.0 + 0j, 50))
```

It prints `3 50`. From $c = 1$, $z$ goes 1, 2, 5 and escapes at the third step.
From $c = - 1$ it swings between $- 1$ and $0$ forever, so it reaches the limit.

NumPy cannot stop one element of an array early. Its version keeps a mask of the
points still running and updates only those, every step:

```python
def escape_numpy(re, im, limit):
    c = re[None, :] + 1j * im[:, None]
    z = np.zeros_like(c)
    count = np.full(c.shape, limit)
    alive = np.ones(c.shape, bool)
    for n in range(1, limit + 1):
        z[alive] = z[alive] ** 2 + c[alive]
        out = alive & (np.abs(z) > 2)
        count[out] = n
        alive &= ~out
    return count
```

The mask makes NumPy pass over the whole grid at every step, even when only the
points near the set are still running. The figure runs both on a coarse grid of
640 points. Drag the step and compare the updates the loop needs with the passes
the mask makes.

```figure
escape-scrub
```

On a 400 by 600 grid with a limit of 100, it takes about `0.17 s`. The Numba
loops in the exercise take about `0.08 s`, and they read like the formula.

Plain Python is less slow here than in the first lesson. Its complex numbers are
built in, so `z * z + c` already runs in C, and Numba gains about 9 times rather
than 130. The exercise asks for 4. The NumPy version above clears 4 as well, so
the exercise also checks that `escape_time` stays compiled.

```exercise
escape-time
```
