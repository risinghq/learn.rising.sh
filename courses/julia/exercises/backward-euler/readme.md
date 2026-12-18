# Backward Euler for a stiff system

Write `backward_euler(A, y0, dt, n)` in `backward_euler.jl`. It takes `n` steps
of size `dt` for the linear system `y' = A y` and returns the last state.

Each step solves for the new state instead of extrapolating to it:

```text
(I − dt·A) · y_next = y
```

The test system has eigenvalues −1 and −1000. Explicit Euler needs `dt < 0.002`
on it. Your method must stay accurate at `dt = 0.01`, and leave `y0` as it was.
