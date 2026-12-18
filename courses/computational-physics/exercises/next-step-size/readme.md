# The next step size

In `next_step_size.py`, write `next_step_size(h, error, tol)`.

An adaptive RK4 method has just tried a step of size `h` and estimated its local
error as `error`. Return the size to try next.

The error scales like `h ** 5`, so the step that would give exactly `tol` is
`h * (tol / error) ** 0.2`. Multiply that by the safety factor `0.9`. Then limit
the change: the new step is at most `5 * h` and at least `0.2 * h`.
