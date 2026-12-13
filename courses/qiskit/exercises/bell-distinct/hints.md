# Hints

1. Right now both qubits come out equal. You need a gate that flips one of them,
   0 to 1 and 1 to 0: the quantum NOT, the `X` gate.
2. It goes after the CNOT and before `measure_all()`, where the comment is.
3. It is a single-qubit gate: it takes one argument, the qubit it flips.
