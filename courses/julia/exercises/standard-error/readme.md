# The error bar

A Monte Carlo estimate is a mean, and a mean has an error bar. For `n`
independent draws it is the sample standard deviation divided by `√n`.

In `standard_error.jl`, write `estimate(f, n, rng)`. It evaluates `f` on `n`
numbers drawn from `rand(rng)` and returns the tuple `(mean, stderr)`.

Quadrupling `n` halves `stderr`. That is the whole cost of the method.
