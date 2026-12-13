# Fidelity with noise

Complete `fidelity(circuit, level)`. Transpile `measured` for `FakePeekskill` at
that `level` with `seed_transpiler=0`. Simulate it with Aer's `SamplerV2`, with
the `noise` model and `SHOTS` repetitions. Return the Hellinger fidelity between
what was measured and the `ideal` distribution. Watch out: `hellinger_fidelity`
expects probabilities and `get_counts()` gives counts, so divide each count by
`SHOTS`.
