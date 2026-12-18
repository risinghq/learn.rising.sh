# Unwrap the path

In `unwrap_path.py`, write `unwrap_path(frames, L)`. `frames` is a NumPy array
of shape `(T, N, 3)`: the wrapped positions of `N` atoms in `T` saved frames, in
a periodic box of side `L`.

Return an array of the same shape with each atom's path unwrapped. The first
frame stays as it is. Every later frame continues the path without a jump when
an atom crosses a wall.

The atoms move less than `L / 2` between two saved frames, so the step between
frames is the minimum image of the difference.
