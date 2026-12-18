# Rescale to a target temperature

In `rescale_velocities.py`, write `rescale_velocities(v, T_target)`. `v` is a
NumPy array of shape `(N, 3)`. Use reduced units, so the temperature is
`T = sum(v**2) / (3 * N)`. Return a new array of velocities, all multiplied by
one factor, so the temperature equals `T_target`.
