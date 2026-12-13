# Hints

1. A GHZ puts one qubit in superposition and spreads that correlation to the
   rest, one at a time.
2. After the superposition, a loop walks over neighboring pairs of qubits: a
   chain of `n` qubits has `n - 1` pairs.
3. Each turn of the loop holds a single two-qubit gate, and its two arguments
   come from the loop counter.
