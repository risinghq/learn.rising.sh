# Hints

1. Use a single seed so that the comparison is reproducible.
2. The level is the first argument of `generate_preset_pass_manager`. Go through
   the levels in a loop.
3. The shape is
   `result[str(___)] = generate_preset_pass_manager(___, backend=backend, seed_transpiler=1).run(qc).depth()`.
