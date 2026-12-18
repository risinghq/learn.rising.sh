# Hints

1. Loop `j` over `range(181)` and set `kdx = pi * j / 180`.
2. Compare `abs(amplification(eta, kdx))` with `1 + 1e-12`.
3. Return `False` at the first wave that grows. Return `True` after the loop.
