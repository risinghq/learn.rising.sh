# Hints

1. Each optimization level is a different pass manager, which is why the counts
   change.
2. Build the pass manager with the level and the chip. The seed fixes the
   routing result.
3. `generate_preset_pass_manager` takes `backend=` and `seed_transpiler=`. On
   the transpiled circuit, `count_ops()` gives the counts by name.
