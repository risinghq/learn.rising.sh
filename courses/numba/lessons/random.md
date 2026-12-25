# Random numbers

Simulations draw random numbers in a loop, one per step, and a loop is what
Numba compiles. This lesson covers the generator inside compiled code, the seed
that makes a run repeatable, and a Monte Carlo estimate of $pi$.

## The generator inside @njit

Guess first. You call `np.random.seed(1)` in plain Python, then a compiled
function that draws one number. You do both again. What do you get?

1. The same number twice.
2. Two different numbers.
3. An error.

<details data-answer="2">
<summary>Result</summary>

Two different numbers. The seed went to NumPy's generator, and the compiled
function draws from Numba's own.

</details>

Numba supports `np.random.random()`, `np.random.randint` and the other functions
of the legacy `np.random` module inside `@njit`. Compiled code has its own
generator, separate from the one Python uses. Seed it inside the compiled
function:

```python
import numpy as np
from numba import njit


@njit
def draws(n, seed):
    np.random.seed(seed)
    out = np.empty(n)
    for i in range(n):
        out[i] = np.random.random()
    return out


print(draws(3, 1).tolist() == draws(3, 1).tolist())
```

It prints `True`.

New NumPy code usually makes a generator with `np.random.default_rng` and passes
it around. A compiled function accepts one as an argument, and then the seed set
in Python does count:

```python
@njit
def draws_from(rng, n):
    out = np.empty(n)
    for i in range(n):
        out[i] = rng.random()
    return out


from_numba = draws_from(np.random.default_rng(1), 3)
from_numpy = np.random.default_rng(1).random(3)
print(from_numba.tolist() == from_numpy.tolist())
```

It prints `True`: both read the same stream. Do not share one such generator
between the threads of a parallel loop, because Numba's support for it is not
thread-safe. The exercises pass a seed instead.

## Estimate pi

Throw `n` points into the unit square. A point lands in the quarter circle when
$x^2 + y^2 < 1$, and that happens with probability $pi / 4$. So four times the
share of points inside estimates $pi$. A loop that draws two numbers per point
and counts the hits does it. The error of such an estimate shrinks as $1 /
sqrt(n)$: a million points give about two correct digits after the decimal
point, and a hundred times more would add one.

## How much faster

Plain Python draws from `random.random()`, which is C code already. So this loop
is less slow than the loops in the first lesson: a million points take about
`0.14 s` in plain Python and `0.024 s` compiled, about 5 times faster. The
exercises ask for 3. The gain comes from the loop around the draws, which the
interpreter runs one instruction at a time.

Two exercises. In `estimate-pi` you write the estimate. In `random-walk` many
walkers take random steps, and their spread grows as $sqrt(n)$.

```exercise
estimate-pi
random-walk
```
