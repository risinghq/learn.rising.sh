# Hints

1. `np.trace(pauli @ error)` is a complex number. The probability uses its
   magnitude, not its real part.
2. Square the magnitude, then divide by 4: the 2 from each trace of a 2×2
   matrix, squared.
3. `abs(np.trace(pauli @ error)) ** 2 / 4`.
