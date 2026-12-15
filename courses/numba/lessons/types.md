# What Numba infers

Numba compiles a function by working out the type of every variable. This lesson
shows how it does that, what the error looks like when it fails, and the one
rule that fixes most of them.

You need the first lesson: `@njit`, and why the first call compiles.

## One type per variable

A compiled function has no room for "a number or an array". Every variable has
one type in the whole function, and so does the return value. Numba does join
some types. An integer that meets a float becomes a float:

```python
import numpy as np
from numba import njit


@njit
def mixed():
    total = 0
    for _ in range(3):
        total += 0.5
    return total


print(mixed())
```

It prints `1.5`. `total` starts as an integer and gains a float, so Numba types
it as a float from the start.

## When the types do not join

Return a number on one path and an array on another, and no single type holds
both:

```python no-run
@njit
def doubled(values):
    if len(values) == 0:
        return 0
    return values * 2.0


doubled(np.array([1.0]))
```

It raises a `TypingError`. Its first lines name the problem:

```text
TypingError
Failed in nopython mode pipeline (step: nopython frontend)
Can't unify return type from the following types: Literal[int](0), array(float64, 1d, C)
```

Read the message from the top. The first line says what could not be done. The
`Return of:` lines give the types that clash and the source line of each. Fix it
in the function: return an array on both paths.

```python
@njit
def doubled(values):
    if len(values) == 0:
        return np.zeros(0)
    return values * 2.0
```

The error shows up at the first call, not when the function is defined, because
that is when Numba knows the argument types.

## What Numba accepts

Inside `@njit` you get numbers, complex numbers, booleans, tuples, NumPy arrays
and most NumPy functions, `range`, and the `math` module. Plain Python objects
such as dictionaries of mixed values, classes of your own and strings you build
up in a loop are limited or not supported. When a function needs one of them,
keep that part outside the compiled function and pass in arrays and numbers.

Next, `rescale` fails to compile on a constant array, and you fix it.

```exercise
fix-types
```
