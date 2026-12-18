# Hints

1. Copy `x` as floats before you perturb it. Work on the copy.
2. For variable `i`, evaluate `f` with `x[i] + h` and with `x[i] - h`. Divide
   the difference by `2 * h`.
3. `np.broadcast_to(sigma, x.shape)` handles both the scalar and the array case.
4. Add the squares. Take the square root once, at the end.
