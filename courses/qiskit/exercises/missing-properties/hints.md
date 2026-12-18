# Hints

1. `target.operation_names` gives the names, and `target[name].items()` gives
   each tuple of qubits with its properties.
2. The properties can be `None`. Check that before you read `.error`.
3. An error of 0 is a declared value. Compare with `None`.
