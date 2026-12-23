# What extrapolation costs in shots

A polynomial ZNE fit is linear in the measured values, so its value at factor 0
is a weighted sum $sum_i w_i E_i$. Complete two functions:

- `extrapolation_weights(factors, degree)` returns the weights $w_i$ for a
  polynomial fit of that degree through the points at `factors`.
- `noise_gain(factors, degree)` returns how many times the shot noise of one
  point grows in the extrapolated value: $sqrt(sum_i w_i^2)$.

For a line through 1, 3 and 5 you should get the weights 1.083, 0.333 and
−0.417, and a gain of 1.21.
