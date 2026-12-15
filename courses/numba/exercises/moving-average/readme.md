# A moving average

In `moving_average.py`, `moving_average(x, w)` takes a 1D array `x` and a window
`w`, and returns the mean of every run of `w` neighbouring values: an array of
`len(x) - w + 1` floats whose first entry is the mean of `x[0:w]`.

The starter adds up each window from scratch and compiles, so it is correct. It
does `w` additions for every output, and on a long window that is too slow. The
grade asks for 1,500 times the speed of the same loop in plain Python on a
window of 500.

Keep `@njit`. Make each output from the one before it.
