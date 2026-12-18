# Hints

1. `K = (2 * k * np.eye(n) - k * np.eye(n, k=1) - k * np.eye(n, k=-1)) / m`.
2. `np.linalg.eigvalsh(K)` returns the eigenvalues of a symmetric matrix,
   sorted.
3. The frequencies are the square roots.
