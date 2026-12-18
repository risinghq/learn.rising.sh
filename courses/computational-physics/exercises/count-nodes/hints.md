# Hints

1. `np.sign(psi)` gives -1, 0 or 1 for each value.
2. Drop the zeros: `s = s[s != 0]`.
3. A change is a pair of neighbours whose product is negative:
   `s[:-1] * s[1:] < 0`.
4. Convert the sum to `int`.
