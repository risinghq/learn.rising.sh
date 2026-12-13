# Hints

1. You need one observable per label and a single Estimator run for all of them.
2. The Estimator returns the values in an array with the same shape as the array
   of observables. The bars need a flat list.
3. `plot_bars` can reuse `expectation_values` and draw with the bar method of
   `axes`.
