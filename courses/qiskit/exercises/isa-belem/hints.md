# Hints

1. An ISA circuit uses only the chip's gates and its connectivity.
2. The preset pass manager takes the backend and knows all of it.
3. Create the pass manager with
   `generate_preset_pass_manager(optimization_level=1, backend=...)` and call
   its `run` method.
