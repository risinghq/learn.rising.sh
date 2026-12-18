# Box–Muller

In `box_muller.py`, write `box_muller(u1, u2)`.

`u1` and `u2` are NumPy arrays of uniform numbers in `(0, 1)` with the same
length. Return one array of length `2 * len(u1)` holding standard normal
numbers: first the cosine values `r cos(theta)`, then the sine values
`r sin(theta)`.

Here `r = sqrt(-2 ln u1)` and `theta = 2 pi u2`.
