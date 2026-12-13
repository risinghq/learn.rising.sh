# Add two integers

Write `add(x, y)`, where `x` and `y` are integers from 0 to 15. It returns a
circuit with the `FullAdderGate(4)` adder that prepares `x` in register `a`, `y`
in register `b`, and measures the whole sum into the 5-bit register `res`.
Careful: the adder leaves the four low bits of the sum in `b`, not in `a`, and
the fifth bit, the carry, in `cout`. Without it, `15 + 1` would measure 0. The
adder expects the qubits in the order `cin`, `a`, `b`, `cout`.
