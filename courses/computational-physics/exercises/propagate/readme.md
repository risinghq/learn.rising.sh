# Propagate an uncertainty

In `propagate.py`, write `propagate(f, x, sigma, h=1e-6)`.

`f` takes a 1-D array and returns one number. `x` is the 1-D array of measured
values. `sigma` is the uncertainty of each value: one number for all, or an
array with one entry per value. The errors are independent.

Return the uncertainty of `f(x)`. Estimate each partial derivative with a
central difference of step `h`. Combine the terms in quadrature:

`sigma_f = sqrt(sum((df/dx_i * sigma_i)**2))`

Leave `x` unchanged.
