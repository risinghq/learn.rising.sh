# Hints

1. There are three steps: prepare the two numbers, add the adder and measure the
   qubits where the sum ends up.
2. The circuit already has its registers. The order in which you pass them to
   the adder is the order of `qc.qubits`.
3. `initialize` takes an integer and the qubits to write it on. `append` places
   a gate on a list of qubits, and `measure` takes a list of qubits to fill a
   register.
