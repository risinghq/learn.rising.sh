# Hints

1. To transpile is to build the pass manager for the requested level and that
   chip, and run it on the circuit.
2. The preset pass manager lives in `qiskit.transpiler`. You build it with the
   level and the backend, and the seed fixes the routing result.
3. `generate_preset_pass_manager` takes the level, `backend=` and
   `seed_transpiler=`. The transpiled circuit comes out of its `run` method.
