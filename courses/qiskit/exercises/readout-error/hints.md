# Hints

1. A `ReadoutError` is given as a matrix of assignment probabilities.
2. Row $i$ is what gets recorded when the true value is $i$. Row 0 splits
   between reading 0 and reading 1.
3. Fill the two rows with `1 - p01`, `p01`, `p10` and `1 - p10`, and add it with
   `add_all_qubit_readout_error`.
