# Hints

1. There is one value for each number of steps, starting at zero.
2. Inside a loop over `k`, build the circuit of `k` steps and turn it into a
   state.
3. The expectation value comes from the `Statevector` method. Keep its real part
   and append it to `values`.
