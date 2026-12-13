# Hints

1. The program is text: the argument names and the CNOTs come from a loop over
   `range(n)`.
2. Use a single qubit as the control of all the CNOTs, and join the pieces with
   `", ".join` and `" ".join`.
3. Define the gate with `gate ghz q0, q1, ... { h q0; cx q0, q1; ... }` and use
   it with `ghz q[0], q[1], ...;`.
