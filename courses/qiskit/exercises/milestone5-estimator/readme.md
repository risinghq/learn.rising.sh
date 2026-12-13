# Milestone 5: run with the Estimator

Complete `run_circuits(n, J, h, dt, steps, shots)`. Run the already transpiled
circuits with the `Estimator` of `qiskit_ibm_runtime` in `FakeManilaV2` mode,
with `shots` and `seed_simulator=5`. Return ⟨M⟩ of each circuit as a `float`.
The catch: each observable must go with the circuit whose `layout` you already
applied, one PUB per pair.
