# The width of a packet

In `packet_width.py`, write `packet_width(x, psi)`. It returns the width of the
wave packet: the standard deviation of the position, taken with the probability
density `|psi|**2`.

`x` is an evenly spaced grid and `psi` is a complex array on it. The density
does not have to be normalised, so divide by its sum first.

`mean = sum(x * p)` and `width = sqrt(sum((x - mean)**2 * p))`, with `p` the
normalised density.
