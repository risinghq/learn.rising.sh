# Follow the memory

Two loops can do the same arithmetic on the same array and differ fourfold in
time. The difference is the order they visit the entries in. This lesson shows
how a NumPy array sits in memory, why the processor reads it in blocks, and how
to order a loop so each block is used in full.

## An array is one long row

Memory is a single line of numbered bytes. A 2D NumPy array is stored row after
row: all of row 0, then all of row 1. This layout is called C order. The entry
`a[i, j]` of an array with `m` columns of `float64` sits `8 × (i × m + j)` bytes
from the start, so `a[i, j + 1]` is the next 8 bytes and `a[i + 1, j]` is
`8 × m` bytes further on.

```python
import numpy as np
from numba import njit

a = np.arange(6.0).reshape(2, 3)
print(a.strides, a.flags.c_contiguous, a.T.flags.c_contiguous)
```

It prints `(24, 8) True False`. A step along a row moves 8 bytes; a step down a
column moves 24, one full row. The transpose `a.T` is the same memory read the
other way, so it is not in C order.

## Memory moves in lines

The processor does not fetch 8 bytes at a time. It copies a 64-byte cache line,
eight `float64` values, into a small fast memory next to the core, the cache.
The next read from that line costs almost nothing. A read from a line that is
not in the cache waits for main memory, which is tens of times slower.

A loop with the column index inside walks each line from start to end and uses
all eight values it loaded. A loop with the row index inside reads one value
from a line and jumps a whole row ahead. On a 2000-column array that jump is 16
KB, and after 2000 rows of such jumps the cache has dropped the first line
before the loop comes back to it.

```figure
cache-lines
```

## Column sums both ways

Summing each column is the clearest case. The direct way follows the column:

```python no-run
@njit
def column_sums_by_column(a):
    out = np.zeros(a.shape[1])
    for j in range(a.shape[1]):
        for i in range(a.shape[0]):
            out[j] += a[i, j]
    return out
```

The same sums come out when the loop runs along each row and adds it into the
whole result vector:

```python
@njit
def column_sums(a):
    out = np.zeros(a.shape[1])
    for i in range(a.shape[0]):
        for j in range(a.shape[1]):
            out[j] += a[i, j]
    return out


print(column_sums(np.arange(6.0).reshape(2, 3)))
```

It prints `[3. 5. 7.]`. On a 2000 by 2000 array the column-first loop takes
about `0.0058 s` and the row-first loop about `0.0014 s`, four times faster.
NumPy's `a.sum(axis=0)` takes about `0.0015 s`: it walks the rows for the same
reason. The order that matters is the array's, not the letters: the row-first
loop over `a.T` is as slow as the column-first loop over `a`.

## When to stop

Matrix multiplication shows the limit. The textbook order `i, j, k` reads one
matrix down its columns; swapping to `i, k, j` makes every inner read run along
a row. On two 800 by 800 matrices the first takes about `0.61 s` and the second
about `0.1 s`. `a @ b` takes `0.007 s`: NumPy hands it to a BLAS library that
splits the matrices into blocks sized for the cache and runs on every core. A
loop of your own wins when no library function fits the work. When one does,
call it.

## A stencil

A stencil updates each grid point from its neighbours. One step of heat
spreading on a grid `u` sets each interior point to

$$
u_(i j) + k (u_(i+1, j) + u_(i-1, j) + u_(i, j+1) + u_(i, j-1) - 4 u_(i j))
$$

and keeps the edges fixed. The new values must come from the old grid, so the
step writes into a new array. Updating `u` in place would mix new values into
the neighbours of later points.

Guess first. Three versions of this step run on a 2000 by 2000 grid. Which one
is the slowest?

1. A compiled loop along the rows.
2. A compiled loop down the columns.
3. NumPy slices.

<details data-answer="3">
<summary>Result</summary>

NumPy slices, at about `0.047 s`. The loop down the columns takes about
`0.025 s`, and the loop along the rows about `0.006 s`. Each slice operation
fills a whole temporary array.

</details>

The loop order matters here as well. On a 2000 by 2000 grid the row-first loop
takes about `0.006 s` and the column-first loop about `0.025 s`. NumPy's slice
version, `u[1:-1, 1:-1] + k * (u[2:, 1:-1] + ...)`, takes about `0.047 s`: each
slice operation makes a full temporary array and walks memory again.

Two exercises. In `column-sums` you reorder the loop. In `heat-step` you write
one step of the stencil.

```exercise
column-sums
heat-step
```
