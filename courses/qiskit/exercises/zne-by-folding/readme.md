# Zero-noise extrapolation by folding

Complete `fold(qc, k)` and `extrapolate(factors, values)`:
`zne(n, J, h, dt, steps, p)` measures ⟨M⟩ with depolarizing noise at factors 1,
3 and 5 and returns `(raw, mitigated)`. `fold` appends `k` times `U† U` after
`U`; `extrapolate` fits a line to `ln(values)` and returns `e` to the intercept.
The catch: without a barrier before each half, the transpiler cancels `U† U` and
the three factors measure the same thing.
