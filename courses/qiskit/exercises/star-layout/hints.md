# Hints

1. A SWAP appears when a two-qubit gate joins two physical qubits that are not
   neighbors.
2. Virtual qubit 0 takes part in all three `cx` gates, so it needs a physical
   qubit with three neighbors. Look at which node of the T has them.
3. `initial_layout[i]` is the physical qubit where virtual qubit `i` goes. The
   four values must be different.
