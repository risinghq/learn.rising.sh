# Hints

1. `backend.qubit_properties(qubit).t1` is the T1, in seconds.
2. After a time `t`, the part that is still in 1 is `math.exp(-t / t1)`. You
   want the rest.
