# Compare the chain's gates

Write `gate_counts(n, steps)`. Build the Ising chain with `rx(0.1)` and
`rzz(0.1)`. Transpile it for a conventional backend and for one with native `rx`
and `rzz`. Return `(cz_conv, rzz_conv, cz_frac, rzz_frac)`.
