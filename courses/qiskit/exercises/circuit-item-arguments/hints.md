# Hints

1. The shape of the arguments of a `CircuitItem` is (configurations,
   parameters). The result keeps the configurations.
2. The result adds the shot and measured-bit axes on the right: `SHOTS` and 3.
3. `rng.random((10, 2))` creates the arguments. The shape of `meas` is (10, 256,
   3).
