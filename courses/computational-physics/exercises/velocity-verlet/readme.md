# One velocity-Verlet step

In `velocity_verlet.py`, write `velocity_verlet(x, v, dt, accel)`. `x` and `v`
are floats or NumPy arrays. `accel(x)` returns the acceleration at position `x`.
Return `(x_new, v_new)` after one step of size `dt`:

`x_new = x + v * dt + a * dt**2 / 2`

`v_new = v + (a + a_new) * dt / 2`

`a` is the acceleration at the old position and `a_new` is the acceleration at
the new position. Call `accel` once for each.
