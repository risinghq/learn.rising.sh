# Milestone 4: the validity time

Complete `validity_time(n, J, h, dt, steps, p, tol)`. Compute the exact curve
and the noisy one, and return the first `t = k·dt` where they differ by more
than `tol`, or `None` if they never do. The trap: compare with the exact
evolution, not with the noiseless Trotter curve.
