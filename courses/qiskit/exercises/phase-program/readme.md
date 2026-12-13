# QASM program with a phase

`phase_program(angle)` returns an OpenQASM program with a Hadamard on each qubit
and a `cz`. Fix it: replace the `cz` with a controlled phase `cu1` of angle
`angle`, so the amplitude of $|11\rangle$ is $e^{i\,\text{angle}}/2$ and the
others do not change.
