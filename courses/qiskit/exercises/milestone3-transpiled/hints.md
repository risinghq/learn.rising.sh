# Hints

1. The backend defines the gates and the map the circuit can run on.
2. Before the `return`, pass `qc` to the pass manager of the fake backend.
3. The shape is
   `generate_preset_pass_manager(___, backend=___, seed_transpiler=___).run(qc)`.
