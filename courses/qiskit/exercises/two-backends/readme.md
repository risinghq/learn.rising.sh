# Compare two estimators

Write `compare_backends(t_steps)`. Build a four-qubit chain for each instant up
to `t_steps`. Run it with `StatevectorEstimator` and with `AerEstimator` on
`FakeBelemV2`. Return
`(number_of_instants, initial_magnetization, maximum_difference)`.
