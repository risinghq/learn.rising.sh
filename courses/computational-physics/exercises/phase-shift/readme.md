# Phase shift

In `phase_shift.py`, write `phase_shift(k, r1, u1, r2, u2)`. It returns the
s-wave phase shift from a radial solution measured at two radii outside the
potential.

Outside the potential, `u(r) = A sin(k*r + delta)`. You are given `u1 = u(r1)`
and `u2 = u(r2)`. Eliminate `A` and solve for `delta`.

Return `delta` in the range `(-pi/2, pi/2)`. The phase shift is only defined up
to a multiple of `pi`.
