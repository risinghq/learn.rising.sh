# Do less work

Compiling removes the interpreter's overhead. It does not remove work your loop
does. A compiled loop that takes a square root at every step still takes it.
This lesson shows two changes that make a compiled loop faster by doing less.

## Skip the square root

The escape-time loop stops a point when $| z | > 2$. In Numba, `abs(z)` of a
complex number computes $sqrt(x^2 + y^2)$:

```python no-run
if abs(z) > 2.0:
    count = n
    break
```

Squaring both sides gives a test that needs no root. For a non-negative number
the comparison does not change: $| z | > 2$ exactly when $| z |^2 > 4$, and $|
z |^2$ is the sum of the squares of the real and imaginary parts.

On a 400 by 600 grid with a limit of 100, the loop with `abs(z)` takes about
`0.083 s`, and the loop that compares the squares takes about `0.039 s`, a bit
over twice as fast, with the same answers. Against plain Python on the exercise
grid the gain goes from about 9 times to about 22.

## Reuse the last answer

A moving average is the mean of each run of `w` neighbouring values. The direct
loop adds each window up again:

```python
import numpy as np
from numba import njit


@njit
def moving_average(x, w):
    out = np.empty(len(x) - w + 1)
    for i in range(len(out)):
        total = 0.0
        for j in range(w):
            total += x[i + j]
        out[i] = total / w
    return out
```

On a million values and a window of 100 it takes about `0.068 s`. That is
`n × w` additions.

Guess first. Two neighbouring windows of 100 values share 99 of them. If you
keep the last total, how many additions and subtractions does the next one need?

1. Two.
2. Fifty.
3. A hundred.

<details data-answer="1">
<summary>Result</summary>

Two. Add the value that enters the window and subtract the one that leaves.

</details>

Neighbouring windows share `w - 1` of their values. Each window is the one
before it plus one value that enters and minus one that leaves, so a running
total makes each output with two operations and not `w`.

```figure
sliding-window
```

The same million values then take about `0.0014 s`, fifty times less, and the
gap grows with `w`. No compiler turns the first loop into the second: the change
is in the algorithm.

The running total has one cost. It keeps the rounding error of every value that
passed through it. For a million values between 0 and 1 the means differ by
about $10^(- 14)$ from the direct loop. After a value of $10^16$ enters and
leaves, the digits it pushed out are lost, and every later mean is wrong.

Compile before you time such a change, as in the first lesson. `escape-squared`
times you against its compiled starter, and `moving-average` against plain
Python.

Two exercises. In `escape-squared` you speed up the escape-time loop. In
`moving-average` you replace the repeated sums.

```exercise
escape-squared
moving-average
```
