# Hints

1. The observable of a PUB is sent as a dictionary from Pauli strings to
   coefficients; the circuit is sent as OpenQASM 3 text.
2. `observable.apply_layout(isa.layout)` gives the five-letter strings;
   `.paulis.to_labels()` and `.coeffs.real.tolist()` give the labels and the
   numbers.
3. Join labels and coefficients with `dict(zip(...))` and the circuit with
   `qiskit.qasm3.dumps(isa)`.
