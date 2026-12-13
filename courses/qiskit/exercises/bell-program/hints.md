# Hints

1. A custom gate is defined with `gate name a, b { ... }` before it is used.
2. The body goes between the braces, with one instruction per gate and a
   semicolon at the end of each.
3. Inside the body, the qubits are the arguments of the gate: `a` and `b`, not
   `q[0]` or `q[1]`.
