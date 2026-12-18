# Wrap atoms into the box

In `wrap_position.py`, write `wrap_position(x, L)`. `x` is a NumPy array of
positions and `L` is the box length. Return the positions folded back into the
box, so every coordinate lies in `[0, L)`. An atom that leaves through one wall
comes back through the opposite wall.
