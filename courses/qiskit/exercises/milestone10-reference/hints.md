# Hints

1. Each instant has its own evolution `exp(-i H t)` from the same initial state.
2. Loop `k` from 0 to `steps`, evolve `psi0` with `expm` and measure `M` with
   its matrix.
3. The form is `psi = expm(-1j * H * ___) @ psi0` and
   `np.vdot(psi, M.to_matrix() @ psi)`.
