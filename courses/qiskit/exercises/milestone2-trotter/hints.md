# Hints

1. The repetition lives inside `trotter`. `step` already knows how to build a
   single evolution.
2. Start a circuit of `n` qubits and compose the step inside a loop.
3. The form is a `for` over `range(___)` with the `qc.compose(...)` line inside.
