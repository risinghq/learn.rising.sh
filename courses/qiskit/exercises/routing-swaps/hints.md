# Hints

1. `generate_preset_pass_manager` takes `initial_layout=layout` next to
   `backend` and `seed_transpiler`.
2. `count_ops().get("cz", 0)` counts the CZ gates of the transpiled circuit.
3. Subtract the $2 (n - 1)$ CZ per step that the chain needs anyway, then divide
   by 3.
