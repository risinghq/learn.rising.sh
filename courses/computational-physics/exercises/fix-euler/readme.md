# Fix this Euler

The `euler` in `fix_euler.py` should be the explicit Euler method for the
oscillator with acceleration `-x`, but its energy does not grow the way it
should. With `dt = 0.1` and 100 steps from `x = 1`, `v = 0`, the energy should
go from 0.5 to 1.3524. Find the bug and fix it.
