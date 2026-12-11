# Pistas

1. Cada instante tiene su propia evolución `exp(-i H t)` desde el mismo estado
   inicial.
2. Recorre `k` de 0 a `pasos`, evoluciona `psi0` con `expm` y mide `M` con su
   matriz.
3. La forma es `psi = expm(-1j * H * ___) @ psi0` y
   `np.vdot(psi, M.to_matrix() @ psi)`.
