# Hints

1. Frequencies `rate` apart look the same, so first take `freq % rate`.
2. Now the value is between 0 and `rate`. If it is above `rate / 2`, mirror it
   with `rate - value`.
3. Return `float(...)` of the result.
