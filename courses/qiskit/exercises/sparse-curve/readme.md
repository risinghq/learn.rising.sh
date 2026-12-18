# The exact curve with sparse matrices

A dense matrix of $H$ for 14 spins has $2^28$ entries, 4.3 GB, and `expm`
already takes 26 seconds at 12 spins. The Ising $H$ has at most $n + 1$ nonzero
entries per row, so its sparse matrix for 14 spins holds about 250 000 numbers.

Write `sparse_curve(n, J, h, dt, steps)`. Return ⟨M⟩ at `t = 0, dt, …, steps·dt`
under the exact evolution from `|0…0⟩`, a list of `steps + 1` floats, without
building a dense matrix or `expm` of one. The tests run 4, 7 and 14 spins.
