# Pistas

1. La evolución exacta aplica la misma matriz `exp(-i H dt)` en cada paso.
2. Calcula la matriz una vez con `expm`, parte de `Statevector.from_label` y
   anota ⟨M⟩ antes de cada evolución.
3. La forma es `U = expm(-1j * dt * hamiltoniano(___).to_matrix())` y, en el
   bucle, `psi = psi.evolve(___)`.
