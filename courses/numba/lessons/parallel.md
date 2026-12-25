# Split the loop

A compiled loop runs on one core. Most machines have four or more. This lesson
splits a loop across them with `prange`, measures what that buys, and shows the
one mistake that makes a parallel loop return wrong answers: two threads writing
to the same place.

## prange

`@njit(parallel=True)` lets Numba run loops on several threads. A loop written
with `prange` in place of `range` is split into blocks of iterations, and each
thread runs one block. The iterations must not depend on each other: no
iteration may read what another one writes.

The escape-time grid fits. Each row is computed from its own coordinates and
written to its own row of the result.

```python
import numpy as np
from numba import get_num_threads, njit, prange


@njit(parallel=True)
def escape_time(re, im, limit):
    result = np.empty((len(im), len(re)), np.int64)
    for row in prange(len(im)):
        for col in range(len(re)):
            c = complex(re[col], im[row])
            z = 0j
            count = limit
            for n in range(1, limit + 1):
                z = z * z + c
                if abs(z) > 2.0:
                    count = n
                    break
            result[row, col] = count
    return result


print(escape_time(np.array([-2.0, 0.0, 1.0]), np.array([0.0]), 20))
```

```text
[[20 20  3]]
```

`parallel=True` with a plain `range` compiles and runs on one thread. Numba
prints a warning that it found nothing to run in parallel, and the loop is as
slow as before.

## What it buys

Guess first. Four threads run on four cores, and each takes one block of rows.
The rows in the middle of the grid need many more steps than the rest. How much
faster is the loop than on one thread?

1. No faster.
2. A bit over twice.
3. Four times.

<details data-answer="2">
<summary>Result</summary>

2.3 times. The slowest thread decides when the loop ends.

</details>

On a 4-core machine with 8 hardware threads, the 600 by 400 grid at
`limit = 100` takes `0.077 s` on one thread. The speedup with `prange`:

| Threads | One block each | One row at a time |
| ------- | -------------- | ----------------- |
| 1       | 1.0×           | 1.0×              |
| 2       | 2.0×           | 2.0×              |
| 4       | 2.3×           | 3.9×              |
| 8       | 3.3×           | 4.5×              |

By default `prange` hands each thread one contiguous block of rows. Two threads
double the speed, because the grid is symmetric and the top and bottom halves
cost the same. Four threads barely help. The rows through the middle of the set
run most points to the limit, and the rows near the top and bottom escape in a
few steps. With four blocks, the two threads with the middle rows do most of the
work while the other two wait.

Smaller blocks spread the slow rows out. `parallel_chunksize(1)` makes each
thread take one row at a time and come back for the next, which gives the second
column:

```python no-run
from numba import parallel_chunksize

with parallel_chunksize(1):
    grid = escape_time(re, im, 100)
```

Eight threads give `4.5×`, not 8×. The machine has four cores, and each core
runs two hardware threads that share its arithmetic units.

Starting the threads costs about 8 µs per call. A loop that runs for less than
that is slower in parallel. Split loops that run for at least a millisecond.

## Sums are safe

A `prange` loop may add into one scalar:

```python
@njit(parallel=True)
def total(values):
    s = 0.0
    for i in prange(len(values)):
        s += values[i]
    return s


print(total(np.arange(1_000_000.0)))
```

```text
499999500000.0
```

Numba sees that `s` is only ever added to. It gives each thread its own copy of
`s` and adds the copies when the loop ends. This works for `+=`, `*=`, `min` and
`max` on a scalar. Float sums can differ in the last digits from the serial
loop, because the additions happen in a different order.

## Array entries are not

Numba does the same for a whole array: `result += row` inside the loop gives
each thread its own copy of `result`. It does not do it for one entry, picked by
an index. Here is the histogram from the nopython lesson with `prange`:

```python no-run
@njit(parallel=True)
def counts(values, lo, hi, bins):
    result = np.zeros(bins, np.int64)
    for i in prange(len(values)):
        v = values[i]
        if lo <= v < hi:
            result[int((v - lo) / (hi - lo) * bins)] += 1
    return result
```

`result[b] += 1` is three steps: read `result[b]`, add one, write it back. Two
threads can both read 41, both write 42, and one count is gone. The figure steps
through it. Threads A and B each add 3 to the same bin.

```figure
lost-update
```

On 10,000,000 values in 10 bins, one run of this loop lost 8.1 million counts.
With 1000 bins the threads collide less often and it lost 786,000. The numbers
change from run to run. It is also slower than the serial loop, `0.032 s`
against `0.011 s`, because the cores fight over the same cache line. Nothing
crashes and no warning appears. The only sign is a wrong total, so check a
parallel loop against the serial one.

## One array per thread

The fix gives each thread its own counts and adds them at the end. Split the
values into one chunk per thread, count each chunk into a local array, and store
it in its own row:

```python
@njit(parallel=True)
def counts(values, lo, hi, bins):
    chunks = get_num_threads()
    size = (len(values) + chunks - 1) // chunks
    partial = np.zeros((chunks, bins), np.int64)
    for c in prange(chunks):
        local = np.zeros(bins, np.int64)
        for i in range(c * size, min((c + 1) * size, len(values))):
            v = values[i]
            if lo <= v < hi:
                local[int((v - lo) / (hi - lo) * bins)] += 1
            elif v == hi:
                local[bins - 1] += 1
        partial[c] = local
    return partial.sum(axis=0)


print(counts(np.array([0.1, 0.2, 0.7, 1.0, 1.5]), 0.0, 1.0, 2))
```

```text
[2 2]
```

Counting straight into `partial[c]` is also correct, but it is slow when the
rows are short. Ten `int64` counts are 80 bytes, so two threads' rows share a
64-byte cache line. Each write by one thread throws the line out of the other
thread's cache, even though they never touch the same entry. This is called
false sharing. On 10,000,000 values:

| Bins | Serial   | Rows of `partial` | Local arrays |
| ---- | -------- | ----------------- | ------------ |
| 10   | 0.0112 s | 0.0121 s          | 0.0038 s     |
| 100  | the same | 0.0061 s          | 0.0037 s     |
| 1000 | the same | 0.0039 s          | 0.0037 s     |

With 1000 bins each row is 8 KB and the threads rarely meet on a line. The local
array avoids the question at every size.

The speedup over the serial loop is about 3×, not 8×. Each value takes a few
instructions, so the loop spends much of its time waiting for memory, and the
memory bus is shared by every core.

Two exercises. In `escape-parallel` you split the escape-time grid. In
`histogram-parallel` you count with one array per thread. Both are graded on the
result and on how many cores the loop keeps busy, not on its speed, because the
speed depends on what else your machine is running.

```exercise
escape-parallel
histogram-parallel
```
