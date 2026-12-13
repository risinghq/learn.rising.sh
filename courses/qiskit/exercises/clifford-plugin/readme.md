# Clifford synthesis plugin

Complete `MyClifford.run`. It receives the `Clifford` in `high_level_object`.
`coupling_map`, `target`, `qubits` and `options` describe the chip and the
options of the method, and this plugin does not use them. If the `Clifford` has
3 qubits or fewer, return its circuit with `synth_clifford_bm`. If it has more,
return `None` so that the transpiler tries the next method. Watch out: `None` is
the signal for "pass". Do not raise an error and do not return an empty circuit.
