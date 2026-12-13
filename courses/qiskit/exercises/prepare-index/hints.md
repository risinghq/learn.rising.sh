# Hints

1. Think of `k` written in binary: each bit of `k` decides whether its qubit
   starts at 0 or at 1.
2. Walk over the `n` qubits with a `for` and decide, qubit by qubit, whether it
   needs an X.
3. A shift and a bit mask give you bit `j` of `k`.
