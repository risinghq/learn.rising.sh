# Prepare the index k

Write `prepare(k, n)`. It returns a circuit of `n` qubits, without measurements,
whose state vector has all its amplitude at index `k` (`k` is the basis index,
from 0 to $2^n - 1$). Careful: qubit 0 is the least significant bit of `k`, not
the first one you write. For example, `prepare(5, 4)` puts the amplitude at
index 5, which is $0101_2$.
