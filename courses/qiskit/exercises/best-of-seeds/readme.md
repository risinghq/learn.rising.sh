# The best of several seeds

Complete `best_of(qc, seeds)`. It takes a circuit `qc` and an iterable `seeds`,
transpiles `qc` with `transpile_with_seed(qc, seed)` for each seed, and returns
the transpiled circuit with the fewest `cx`. Watch out: you return the circuit,
not its count or the seed. Also, `seeds` can be a `range` or a generator, which
you can walk through only once.
