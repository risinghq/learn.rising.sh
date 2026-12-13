# A twirling variant

Complete `variant(before)`. It takes a two-letter string such as `"XZ"` (the
right letter is qubit 0) and returns a two-qubit circuit with that Pauli before
a CNOT and another Pauli after it, so that the whole is still the same CNOT. The
Pauli after is the one you get by pushing `before` through the CNOT: $P_R =
\mathrm{CX}\,P_L\,\mathrm{CX}^\dagger$. With `after = before`, only some of the
16 Paulis come out right.
