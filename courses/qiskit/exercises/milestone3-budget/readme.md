# Milestone 3: the depth budget

Complete `max_steps(n, J, h, dt, budget)`. Return the largest number of steps,
from 1 to 10, whose chain transpiled for `FakeFez` (level 3,
`seed_transpiler=1`) does not go over `budget` in depth. Return `0` if none
fits. The catch: the depth that counts is the one of the transpiled circuit, not
the one of the logical chain.
