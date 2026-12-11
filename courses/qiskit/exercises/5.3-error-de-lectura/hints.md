# Pistas

1. Un `ReadoutError` se da como una matriz de probabilidades de asignación.
2. La fila $i$ es lo que se registra cuando el valor verdadero es $i$: la fila 0
   reparte entre leer 0 y leer 1.
3. Rellena las dos filas con `1 - p01`, `p01`, `p10` y `1 - p10`, y añádelo con
   `add_all_qubit_readout_error`.
