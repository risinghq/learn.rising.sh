# GHZ correlations

Complete `correlations(n)`. Prepare an `n`-qubit GHZ state (an H on qubit 0 and
a chain of CNOTs). Return a dictionary `{label: value}` with $chevron.l Z_0 Z_i
chevron.r$ for $i = 1 , ... , n - 1$. Each label has `n` letters: a Z on qubits
0 and `i` and an I on the others. Qubit 0 is the rightmost letter.
