# Hints

1. Create a circuit with `n` qubits and repeat the layer `steps` times.
2. One layer is an `rx` on every qubit, then `rzz` on the odd bonds and on the
   even bonds. A bond joins `qubit` and `qubit + 1`.
3. Write the two sets of bonds as `range` calls with a step of 2: one starts at
   1, the other at 0. End each layer with a barrier.
