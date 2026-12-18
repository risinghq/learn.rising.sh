# Frequencies of a spring chain

In `chain_frequencies.py`, write `chain_frequencies(n, k, m)`.

`n` equal masses `m` sit in a row between two fixed walls. Each neighbouring
pair, and each end mass and its wall, is joined by a spring of stiffness `k`.
Return the `n` normal-mode angular frequencies as a sorted NumPy array, lowest
first.

Build the matrix `K` with `2k / m` on the diagonal and `-k / m` next to it. The
squared frequencies are its eigenvalues.
