# Hints

1. A synthesis plugin receives the high-level object and returns a circuit, or
   `None` if it gives up.
2. Inside `run`, decide based on `high_level_object.num_qubits`.
3. `synth_clifford_bm` takes the Clifford and returns its circuit.
