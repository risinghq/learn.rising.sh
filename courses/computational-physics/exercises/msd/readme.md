# Measure the mean squared displacement

In `msd.py`, write `mean_squared_displacement(paths)`. `paths` is an array of
shape `(walkers, times)` with each walker's position at each time. Return the
array of length `times`: for each time, the average over the walkers of the
squared distance from that walker's starting position.

The starting position is the first column. It need not be zero.
