# GHZ QASM program

Write `ghz_program(n)`: it returns an OpenQASM 2.0 program with a register `q`
of `n` qubits and a gate `ghz` with `n` arguments, defined with one Hadamard and
`n - 1` CNOTs, applied to the whole register. The expected state is
$(|0\ldots0\rangle+|1\ldots1\rangle)/\sqrt2$, with the gate as a single
instruction.
