# Keep the synthesis with the fewest CNOTs

No Clifford synthesis method wins on every input. Write `fewest_cx(clifford)`,
which tries `synth_clifford_ag`, `synth_clifford_greedy`,
`synth_clifford_layers` and, for up to 3 qubits, `synth_clifford_bm`. Return the
circuit whose CNOT count is lowest once it is lowered to `cx` and `u`.
