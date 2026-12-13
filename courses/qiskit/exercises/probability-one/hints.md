# Hints

1. A single PUB sweeps all the angles at once: the circuit, the parameter values
   and the shots.
2. `data.meas` is a `BitArray` with the shape of the angles and it has the
   method `expectation_values`.
3. Add the parameter axis with `[..., None]` and return `(1 - ...) / 2`.
