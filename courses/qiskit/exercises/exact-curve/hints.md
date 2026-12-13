# Hints

1. The exact evolution applies the same matrix `exp(-i H dt)` at every step.
2. Compute the matrix once with `expm`, start from `Statevector.from_label` and
   record ⟨M⟩ before each evolution.
3. The shape is `U = expm(-1j * dt * hamiltonian(___).to_matrix())` and, in the
   loop, `psi = psi.evolve(___)`.
