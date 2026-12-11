# Pistas

1. Cada paso tiene una fase de enlaces y otra de campos locales; los enlaces
   impares empiezan en el qubit 1.
2. En `cadena`, cambia el `pass` por dos bucles de `rzz`. En `transpilar`, suma
   las dos puertas a `base` solo si `fraccional`.
3. Las formas son `for q in range(___, n - 1, 2): qc.rzz(2 * J * dt, q, q + 1)`
   y `base = [...] + (["rx", "rzz"] if ___ else [])`.
