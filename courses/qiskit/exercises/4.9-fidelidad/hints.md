# Pistas

1. Un simulador con ruido muestra cuánto daña cada nivel: más puertas de dos
   qubits acumulan más ruido.
2. Pasa `medido` transpilado a `SamplerV2` de `qiskit_aer.primitives`, con el
   modelo de ruido en `backend_options`; el registro de `measure_all` se llama
   `meas`.
3. `hellinger_fidelity(p, q)` compara dos diccionarios de probabilidades; los
   conteos de `get_counts()` hay que dividirlos primero.
