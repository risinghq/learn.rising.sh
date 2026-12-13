# Hints

1. A noisy simulator shows how much damage each level does: more two-qubit gates
   pile up more noise.
2. Pass the transpiled `measured` to `SamplerV2` from `qiskit_aer.primitives`,
   with the noise model in `backend_options`. The register that `measure_all`
   creates is called `meas`.
3. `hellinger_fidelity(p, q)` compares two dictionaries of probabilities. The
   counts from `get_counts()` must be divided first.
