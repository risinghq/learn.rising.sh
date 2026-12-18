# Hints

1. An extra turn of π is a `z` on each qubit: `rzz(θ + π)` is `rzz(θ)` followed
   by two `z`, up to a global phase.
2. An `x` on one qubit, before and after, changes the sign of the angle.
3. Take whole turns of π away until the angle is between `-π/2` and `π/2`.
   `round(theta / pi)` says how many. An even number needs no `z`.
