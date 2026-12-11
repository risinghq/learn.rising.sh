# Pistas

1. La evolución exacta multiplica el estado inicial por `exp(-i H t)`.
2. Cambia la línea marcada por una asignación a `psi` con `expm` y la matriz de
   `H`.
3. La forma es `psi = expm(-1j * H.to_matrix() * ___) @ psi`.
