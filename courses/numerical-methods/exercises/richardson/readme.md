# Richardson's table

Write `richardson(f, x, h, levels)` in `richardson.py`. It estimates the slope
of `f` at `x` from central differences with steps `h`, `h / 2`, `h / 4`, and so
on, `levels` of them.

Build the table row by row. Row `i` starts with the central difference at step
`h / 2**i`. Each later entry in the row uses the entry to its left and the one
above that:

```text
T[i][j] = T[i][j - 1] + (T[i][j - 1] - T[i - 1][j - 1]) / (4**j - 1)
```

Return the last entry of the last row. With one level, that is the plain central
difference.
