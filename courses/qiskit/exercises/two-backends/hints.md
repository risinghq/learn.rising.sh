# Hints

1. Build one circuit per instant and use the same magnetization observable on
   both backends.
2. Transpile the circuits for `FakeBelemV2` before passing them to the Aer
   estimator.
3. Convert the values to `float` and compute the maximum difference between the
   two lists.
