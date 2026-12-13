# Hints

1. For PEC, inverting the model costs $\gamma = e^{2\sum_j r_j}$ per layer.
2. The inverted model is another `PauliLindbladMap`, and that object can compute
   its own $\gamma$.
3. `model.inverse().___()`, with the method that returns $\gamma$.
