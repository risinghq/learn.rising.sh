# Hints

1. Walk `circuit.data` in reverse and skip every instruction that is not a `cx`.
2. `circuit.find_bit(q).index` turns a qubit of the instruction into its index.
3. Check the pair first, then carry the observable past the gate with
   `pauli.evolve(CXGate(), qargs=pair)`.
