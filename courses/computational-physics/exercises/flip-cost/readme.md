# Cost of a flip

In `flip_cost.py`, write `flip_cost(spins, i, J)`. It returns the change in
energy if spin `i` of the ring flips. Only the two bonds at `i` change, so

`delta E = 2 * J * s[i] * (s[i-1] + s[i+1])`

The ring wraps: the neighbours of the last spin are the one before it and the
first.
