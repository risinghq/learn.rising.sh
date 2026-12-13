# Hints

1. A PUB bundles a circuit and the observable you want to measure.
2. Create the `Estimator` with `mode=backend` and set `default_shots` and
   `simulator.seed_simulator` in its options.
3. The form is `estimator.run(list(zip(___, ___))).result()`, then
   `float(pub.data.evs)` for each result.
