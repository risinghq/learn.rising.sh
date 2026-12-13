# Hints

1. A smaller standard error needs a smaller target precision. The Estimator
   adjusts the shots to reach it.
2. You set the precision in two places: in the options and as an argument of
   `run`. The argument of `run` overrides the options.
3. Lower the `precision=0.05` of the `run` call to `precision=0.01`.
