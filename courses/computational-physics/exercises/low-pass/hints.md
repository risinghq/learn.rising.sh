# Hints

1. `bins = dft(samples)`, and `size = len(bins)`.
2. Bin `n` and bin `size - n` are mirrors, so both have the frequency
   `min(n, size - n)`.
3. Build a new list of bins with a conditional expression:
   `value if min(n, size - n) <= cutoff else 0`.
4. `dft(kept, sign=1)` gives `size` times the signal. Divide each real part by
   `size`.
