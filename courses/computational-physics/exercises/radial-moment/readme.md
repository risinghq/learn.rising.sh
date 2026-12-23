# Radial moment

In `radial_moment.py`, write `radial_moment(r, u, p)`. It returns the
expectation value of `r**p` for a radial wave function.

`r` and `u` are lists or NumPy arrays of the same length. `u` holds
`u(r) = r R(r)` at the points `r`, which are evenly spaced. The probability
density is `u**2`, so

`<r**p> = sum(r**p * u**2) / sum(u**2)`

`u` need not be normalised. Return a float.
