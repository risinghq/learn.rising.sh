# Hints

1. Build the same Ising chain and the magnetization observable before you call
   OBP.
2. Separate the layers with `slice_by_gate_types` and combine the layers that
   remain.
3. The final result holds the number of terms, the depth and the expectation
   value.
