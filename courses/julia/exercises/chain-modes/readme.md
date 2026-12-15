# Vibrations of a chain

A row of `n` unit masses is joined by unit springs, and both ends are fixed to
walls. Its normal modes are the eigenvectors of the matrix with 2 on the
diagonal and −1 beside it, and the angular frequency of each mode is the square
root of its eigenvalue.

In `chain_modes.jl`, write `chain_frequencies(n)`. It returns the `n`
frequencies, smallest first.

For `n = 2` the eigenvalues are 1 and 3, so the answer is `[1, √3]`. A chain of
one mass between two walls has the single frequency `√2`.
