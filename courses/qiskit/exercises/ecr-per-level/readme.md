# Count the ECR gates per level

Complete `ecr_per_level(circuit)`. It transpiles `circuit` for `FakeSherbrooke`
at each level, from 0 to 3, with `seed_transpiler=12345`. It returns a list with
the `ecr` count of each result, in that order. Then see at which level the count
drops.
