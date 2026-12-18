# The two bands of a diatomic chain

In `diatomic_bands.py`, write `diatomic_bands(q, k, m1, m2)`.

A chain alternates masses `m1` and `m2`, joined by springs of stiffness `k`. The
lattice spacing is 1 and `q` is the wave number. For each `q` the chain has two
angular frequencies. They are the square roots of the eigenvalues of the 2 by 2
matrix

- `D[0][0] = 2 * k / m1` and `D[1][1] = 2 * k / m2`,
- `D[0][1] = off` and `D[1][0]` the complex conjugate of `off`, with
  `off = -k * (1 + exp(-1j * q)) / sqrt(m1 * m2)`.

Return `(acoustic, optical)`, the lower and the upper frequency.
