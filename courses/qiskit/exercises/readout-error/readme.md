# Readout error model

Complete `readout_model(p01, p10)`. It returns a `NoiseModel` with a
`ReadoutError` on all qubits, where `p01` is the probability of reading 1 when
the true value is 0 and `p10` the probability of reading 0 when it is 1. Mind
that the assignment matrix has one row per true value, and each row sums to 1.
For example, with `p01 = 0.05` and `p10 = 0.10`, a qubit in $| 1 chevron.r$ is
read as `0` 10% of the time.
