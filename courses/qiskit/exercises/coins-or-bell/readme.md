# Coins or a Bell pair

`bell` is an entangled pair. `coins` holds two qubits that a third qubit fixed
to `00` or `11` before you look, like two rigged coins. Measured in the Z basis
both give only `00` and `11`.

Complete `in_x_basis(pair)`. It returns a copy of the pair with an `h` on qubits
0 and 1 and a measurement of those two qubits only, into two classical bits.

Then complete `entangled(pair)`. It samples `in_x_basis(pair)` with 1024 shots
and returns `True` when `01` and `10` together make up less than 5% of them.
