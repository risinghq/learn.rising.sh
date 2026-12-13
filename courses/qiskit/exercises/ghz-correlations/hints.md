# Hints

1. A GHZ state starts with an H on qubit 0, and each CNOT extends the
   entanglement to the neighbouring qubit.
2. With `ghz.h(0)` and `ghz.cx(i, i + 1)` for `i` from 0 to `n - 2` you get the
   GHZ state.
3. Build each label from a list of `n` `"I"` letters and put `"Z"` at positions
   `n - 1` and `n - 1 - i`.
