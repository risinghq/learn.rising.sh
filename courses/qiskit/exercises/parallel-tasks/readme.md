# Parallel tasks

Write `depths(circuits)`. It transpiles each circuit at level 1 for `FakeFez`.
It returns one reference per call of the function decorated with
`distribute_task`, and returns the list of depths after `get`.
