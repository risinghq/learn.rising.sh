# Hints

1. The exact evolution multiplies the initial state by `exp(-i H t)`.
2. Replace the marked line with an assignment to `psi` using `expm` and the
   matrix of `H`.
3. The form is `psi = expm(-1j * H.to_matrix() * ___) @ psi`.
