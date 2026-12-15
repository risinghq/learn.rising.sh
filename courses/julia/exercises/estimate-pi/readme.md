# Estimate π

Throw `n` random points into the unit square. The share that lands inside the
quarter circle `x² + y² < 1` is π/4.

In `estimate_pi.jl`, write `estimate_pi(n, rng)`. It draws all its numbers from
`rng`, so the same seed gives the same answer, and it returns four times the
share of points inside.
