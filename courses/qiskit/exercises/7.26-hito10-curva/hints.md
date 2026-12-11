# Pistas

1. Un número de pasos sirve si toda la curva queda cerca de la exacta y el
   circuito cabe en el hardware.
2. En el bucle de `evaluar`, compara `exacta` con ⟨M⟩ del circuito de Trotter de
   `k` pasos y conserva el máximo.
3. Las formas son `error = max(error, abs(exacta - ___))` y
   `if error < 0.02 and profundidad <= ___: return pasos`.
