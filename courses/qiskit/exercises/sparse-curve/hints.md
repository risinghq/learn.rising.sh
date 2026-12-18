# Hints

1. `SparsePauliOp.to_matrix(sparse=True)` returns a SciPy sparse matrix, for
   both `H` and `M`.
2. `expm_multiply(A, psi)` returns `expm(A) @ psi` without forming `expm(A)`.
   Call it once per step with `A = -1j * dt * H`.
3. Record ⟨M⟩ before each step, as `float(np.real(np.vdot(psi, M @ psi)))`,
   starting from `psi[0] = 1`.
