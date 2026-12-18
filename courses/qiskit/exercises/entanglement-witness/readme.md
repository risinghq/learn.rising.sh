# Prove the entanglement

Without entanglement, `|<XX>| + |<ZZ>|` cannot pass 1. Complete
`witness(evs, stds)`. Both arguments are dictionaries with the keys `"XX"` and
`"ZZ"`. Return two numbers:

1. The sum of the absolute values.
2. How many standard errors the sum is above 1. The two errors are independent,
   so they add in quadrature.

Then complete `is_entangled(evs, stds, sigmas=3)`. It returns `True` only when
the sum is at least `sigmas` standard errors above 1.

With `evs = {"XX": 0.9, "ZZ": -0.6}` and `stds = {"XX": 0.03, "ZZ": 0.04}`, the
sum is 1.5 and it is 10 standard errors above 1.
