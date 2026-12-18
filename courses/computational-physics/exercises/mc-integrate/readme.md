# Monte Carlo integral

In `mc_integrate.py`, write `mc_integrate(f, a, b, uniforms)`. `uniforms` is a
list of numbers in `[0, 1)`. Map each one to a point `x = a + (b - a) * u`.
Return the average of `f(x)` over the points, times the width `b - a`.
