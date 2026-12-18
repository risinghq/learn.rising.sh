# Hints

1. Let `count = len(samples)`. The result has `count` entries.
2. The outer loop is over `n`, the inner loop over `k`.
3. The factor is `cmath.exp(-2j * pi * k * n / count)`.
4. Build each bin as a sum, then collect the bins in a list.
