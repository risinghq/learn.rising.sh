# Transpile and compute the value

Write `pattern(qc, obs, level)`. Use `FakeBelemV2` and the optimization level
`level`. Return a tuple `(isa, value)`: the ISA circuit of `qc`, and the exact
expectation value of `obs` on that circuit, computed with
`StatevectorEstimator`.
