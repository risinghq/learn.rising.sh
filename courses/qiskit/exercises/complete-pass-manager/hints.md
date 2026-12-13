# Hints

1. A pass manager only adapts the circuit to what it knows about the chip. If
   you do not say which chip, it has no basis gates and no connectivity.
2. The chip is given when you build the pass manager, not when you run it.
3. `generate_preset_pass_manager` accepts the `backend=` argument.
