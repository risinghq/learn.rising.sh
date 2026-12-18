# Compile a loop with Numba

A loop over a million numbers takes Python a sixth of a second. One line of
Numba makes the same loop more than a hundred times faster. This lesson shows
why the loop is slow, what `@njit` does about it, and how to time the result
fairly.

You need to know how to write a function and a loop in Python, and what a NumPy
array is.

## Why the loop is slow

```python
import time

import numpy as np


def sum_of_squares(x):
    total = 0.0
    for v in x:
        total += v * v
    return total


x = np.random.default_rng(0).random(1_000_000)
start = time.perf_counter()
sum_of_squares(x)
print(f"plain Python: {time.perf_counter() - start:.3f} s")
```

It prints about `0.15 s`. For every element, Python makes a new float object
from the array, looks up what `*` means for its type, allocates the product,
then does the same for `+=`. The arithmetic itself is a nanosecond of that; the
rest is the interpreter deciding, again, what each operation means.

## @njit

Numba reads the function once, works out the type of every variable, and
compiles it to machine code with LLVM. Put `@njit` above the function, or wrap
an existing one:

```python
from numba import njit

fast = njit(sum_of_squares)
```

`njit` is short for "no-Python JIT": the compiled code never goes back to the
interpreter, so it runs as a C loop would.

### Before you run it, guess

Time three calls of `fast(x)` in a row. How does the first one compare with the
plain Python loop?

1. About a hundred times faster, like the others.
2. A few times faster.
3. About as slow as plain Python, or slower.

```python
for call in range(3):
    start = time.perf_counter()
    fast(x)
    print(f"call {call + 1}: {time.perf_counter() - start:.4f} s")
```

<details data-answer="3">
<summary>Result</summary>

The first call takes about `0.17 s`, longer than plain Python. The next two take
about `0.0012 s`, 130 times faster. The first call paid for the compiling.

</details>

## The first call compiles

Numba compiles when the function is first called, for the types of the arguments
it was called with. A later call with the same types reuses that machine code. A
call with new types compiles a second version:

```python
fast(np.arange(10))
print(fast.signatures)
```

It lists two signatures: one for an array of `float64` and one for an array of
`int64`. Each was compiled once.

## Time it fairly

A fair timing leaves the compile out and keeps the best of several runs, since
anything else on the machine can only slow a run down. Comparing with the plain
loop in the same run makes the result hold on a slow or busy machine too: both
slow down together.

That is how this course grades speed. Each exercise times your function against
the same loop in plain Python, after one untimed call, and asks for about a
third of the speedup `@njit` measured on that loop. A miss means the function
runs uncompiled, or does much more work than it needs.

NumPy is fast here too: `np.sum(x * x)` takes about `0.002 s`. Numba matters
when the work does not fit one array operation, as in the next lessons.

```exercise
pair-energy
```
