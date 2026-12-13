# Maximum Trotter steps

Write `max_steps(n, budget)`. `n` is the number of spins and `budget` is the
maximum allowed depth. `trotter(n, steps)` is already written. Transpile the
circuit of `steps` from 1 to 10 for `FakeFez()` at level 3 with
`seed_transpiler=1`. Return the largest number of steps whose depth does not go
over the budget, or 0 if not even one fits. Watch out: count the depth of the
transpiled circuit, not of the abstract one.
