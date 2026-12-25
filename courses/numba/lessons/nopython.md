# What Numba compiles

Numba compiles a subset of Python: numbers, NumPy arrays, tuples, loops and most
of NumPy's functions. This lesson shows how it decides the type of each
variable, how to read the error when it cannot, and how to shape a loop so it
compiles.

## One type per variable

A compiled function has no room for "a number or an array". Numba gives every
variable one type for the whole function, worked out from what is assigned to
it, and the return value gets one type too. `total = 0.0` makes `total` a
`float64`; `for v in x` over a `float64` array makes `v` one too.

Some types join. An integer that meets a float becomes a float:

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

Guess first. A compiled function returns `0` when its array is empty, and an
array otherwise. You call it with an array that holds one number. What happens?

1. It returns an array, because the `0` path does not run.
2. It raises an error when you define it.
3. It raises an error when you call it.

<details data-answer="3">
<summary>Result</summary>

It raises an error when you call it. Numba compiles both paths, even the one
that does not run. It does so at the first call, when it learns the argument
types.

</details>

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
numba.core.errors.TypingError: Failed in nopython mode pipeline (step: nopython frontend)
Can't unify return type from the following types: Literal[int](0), array(float64, 1d, C)
```

Read the message from the top. The first line says which step failed. The next
names what could not be typed, and the `Return of:` lines below it give the
source line of each clashing type. Fix it in the function: return an array on
both paths.

```python
@njit
def doubled(values):
    if len(values) == 0:
        return np.zeros(0)
    return values * 2.0


print(doubled(np.array([1.0, 2.0])))
```

It prints `[2. 4.]`.

A list has one element type as well. A list that starts with a float cannot take
a string later; the error then names the operation, here
`list.append for list(float64)`, and the value it was given.

## What to use inside @njit

| Works                                  | Does not                           |
| -------------------------------------- | ---------------------------------- |
| `int`, `float`, `complex`, `bool`      | objects of your own classes        |
| NumPy arrays and most NumPy functions  | pandas, SciPy and other libraries  |
| `range`, `for`, `while`, `if`, `break` | lists or dictionaries mixing types |
| tuples, and lists or dicts of one type | reading files                      |
| `math` and `cmath` functions           | text made from a float with `str`  |

Two of these have a way in. `numba.experimental.jitclass` compiles a class of
your own when you declare the type of every field, and the separate
`numba-scipy` package adds SciPy's special functions.

`str` of a float is worse than an error: it compiles, and returns
`<object type:float64>` in place of the digits.

Keep the compiled function to the numeric core and do the rest, such as reading
input and plotting, in plain Python around it. Pass arrays and numbers in, and
take arrays and numbers out.

## Allocate once, then fill

A compiled loop is fast at reading and writing array entries, so make the output
array before the loop and write into it. Here every entry of `x` adds one to a
count, chosen by its value:

```python
@njit
def parity(x):
    result = np.zeros(2, np.int64)
    for v in x:
        result[v % 2] += 1
    return result


print(parity(np.arange(7)))
```

It prints `[4 3]`: four even numbers and three odd ones from 0 to 6. The index
`v % 2` is an integer because `v` is; when a float sets the index, convert it
with `int(...)`.

A histogram is the same loop with the bin number as the index. NumPy has
`np.histogram`, but writing it yourself is the shape of most loops Numba is for:
one pass over the data, a little arithmetic, a write into an array.

Two exercises. In `histogram` you write that loop. In `fix-types`, `rescale`
fails to compile on a constant array: read the error and fix the line it names.

```exercise
histogram
fix-types
```
