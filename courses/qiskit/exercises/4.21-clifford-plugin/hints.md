# Pistas

1. Un plugin de síntesis recibe el objeto de alto nivel y devuelve un circuito,
   o `None` si se rinde.
2. Dentro de `run`, decide según `high_level_object.num_qubits`.
3. `synth_clifford_bm` recibe el Clifford y devuelve su circuito.
