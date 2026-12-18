# Autocorrelation

In `autocorrelation.py`, write `autocorrelation(series, lag)`. It measures how
much a measurement still remembers `lag` steps later.

Let `m` be the mean of the series. Return

`sum of (x[t] - m) * (x[t+lag] - m) over t = 0 .. n-lag-1`

divided by `sum of (x[t] - m)**2 over all t`. Lag 0 gives 1.
