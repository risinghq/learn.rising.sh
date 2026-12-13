# Milestone 10: the error of the curve

Complete `evaluate(n, J, h, T, steps)` and `choose_steps(n, J, h, T)`.
`evaluate` returns the largest error `|exact − Trotter|` over all the instants
and the depth of the circuit with measurements on `FakeFez`. `choose_steps`
tries growing step counts from 1 and returns the first one with an error below
`0.02` and a depth of at most `200`. The catch: the error that counts is the
worst one on the curve, not the one at the last instant.
