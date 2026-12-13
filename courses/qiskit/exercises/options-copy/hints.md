# Hints

1. `Estimator` copies the options dictionary when it is created, so the `opts`
   dictionary is no longer connected to `est`.
2. The change has to be made on the options of `est` itself.
3. `est.options` is an object with one attribute per option. Assign the shots
   there.
