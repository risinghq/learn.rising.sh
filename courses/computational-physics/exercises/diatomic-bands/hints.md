# Hints

1. Build `D` as a complex 2 by 2 NumPy array. `np.conj(off)` is the lower left
   entry.
2. `np.linalg.eigvalsh(D)` accepts a complex Hermitian matrix and returns the
   eigenvalues, lowest first.
3. Take the square roots and return the two as a tuple.
