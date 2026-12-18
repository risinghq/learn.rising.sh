# Hints

1. Keep a list `at` where `at[p]` is the qubit on wire `p` now. It starts as
   `[0, 1, ..., n - 1]`.
2. A `swap` on wires `a` and `b` exchanges `at[a]` and `at[b]`.
   `routed.find_bit(qubit).index` gives a wire's index.
3. `at` answers "which qubit is on this wire". The question is the inverse:
   "which wire holds this qubit".
