# Estimated usage of a circuit

Write `estimate_usage(backend, qc, runs)`: schedule `qc` at level 0 with ALAP,
add the circuit, the reset and `rep_delay`, add 2 seconds and round up.
