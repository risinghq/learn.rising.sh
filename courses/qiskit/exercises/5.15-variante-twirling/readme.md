# Una variante de twirling

Completa `variante(antes)`: recibe una cadena de dos letras como `"XZ"` (la
letra de la derecha es el qubit 0) y devuelve un circuito de dos qubits con esa
Pauli antes de una CNOT y otra Pauli después, de modo que el conjunto siga
siendo la misma CNOT. La Pauli de después es la que sale de empujar `antes` a
través de la CNOT: $P_R = \mathrm{CX}\,P_L\,\mathrm{CX}^\dagger$. Con
`despues = antes` solo salen bien algunas de las 16 Paulis.
