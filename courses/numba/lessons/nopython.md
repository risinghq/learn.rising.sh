# What Numba compiles

Numba compiles a subset of Python: numbers, NumPy arrays, tuples, loops and most
of NumPy's functions. This lesson shows how it decides the type of each
variable, what it does with code outside that subset, and how to shape a loop so
it compiles.

## One type per variable

Numba gives every variable a single type, worked out from what is assigned to
it. `total = 0.0` makes `total` a `float64`; `for v in x` over a `float64` array
makes `v` one too. When two assignments disagree in a way that has a common
type, such as an `int` and a `float`, Numba widens the variable to the `float`.
When they share no type, it stops:

```python
import numpy as np
from numba import njit
from numba.core.errors import TypingError


@njit
def labels(x):
    found = [x[0]]
    found.append("big")
    return len(found)


try:
    labels(np.ones(3))
except TypingError as error:
    print(str(error).splitlines()[1])
```

`found` became a list of `float64` on its first line, so appending a string is
an error that starts
`Invalid use of BoundFunction(list.append for list(float64)` and ends
`with parameters (Literal[str](big))`. The error comes at the first call, when
Numba compiles, and it names the operation it could not type.

## What to use inside @njit

| Works                                  | Does not                           |
| -------------------------------------- | ---------------------------------- |
| `int`, `float`, `complex`, `bool`      | objects of your own classes        |
| NumPy arrays and most NumPy functions  | pandas, SciPy and other libraries  |
| `range`, `for`, `while`, `if`, `break` | lists or dictionaries mixing types |
| tuples, and lists or dicts of one type | reading files                      |
| `math` and `cmath` functions           |                                    |

Keep the compiled function to the numeric core and do the rest, such as reading
input and plotting, in plain Python around it.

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

```exercise
histogram
```
