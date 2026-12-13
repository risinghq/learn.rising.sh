# Count the CZ gates per level

Complete `transpile_at_level(circuit, level)`. It transpiles `circuit` for
`FakeFez` at that optimization level with `seed_transpiler=1` and returns the
ISA circuit. Then compare how many `cz` gates are left from level 0 to level 3.
