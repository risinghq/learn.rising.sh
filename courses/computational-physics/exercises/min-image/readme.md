# The minimum image

In `min_image.py`, write `min_image(dx, L)`. `dx` is a separation along one axis
of a periodic box of length `L`. It may be a float or a NumPy array. Return the
separation to the nearest copy of the other atom, so the result lies between
`-L / 2` and `L / 2`.

Two atoms at `0.5` and `9.5` in a box of length `10` are `1.0` apart through the
wall, not `9.0`.
