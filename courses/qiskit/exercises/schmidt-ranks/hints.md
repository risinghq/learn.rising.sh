# Hints

1. `Statevector(circuit).data` holds the $2^n$ amplitudes, with qubit 0 as the
   lowest bit of the index.
2. `reshape(2 ** (n - k), 2 ** k)` puts qubits `k..n-1` on the rows and qubits
   `0..k-1` on the columns.
3. The Schmidt rank is the number of singular values above a small tolerance,
   such as `1e-9`. Rounding leaves tiny ones that are not zero.
