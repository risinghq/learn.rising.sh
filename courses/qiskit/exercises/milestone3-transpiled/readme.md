# Milestone 3: the transpiled circuit

`circuit(n, J, h, dt, steps)` already builds the Trotter chain. Transpile it for
`FakeFez` at level 3 with `seed_transpiler=1` and return the transpiled circuit.
It must use only `FakeFez` gates and make the same evolution as the chain.
