# Poisson FFT

In `poisson_fft.py`, write `poisson_fft(rho)`.

`rho` is a 2-D NumPy array of charge on a periodic grid with spacing 1. Return
the potential `phi` that solves `-laplacian(phi) = rho`, where the laplacian is
the five-point difference

`phi[i+1, j] + phi[i-1, j] + phi[i, j+1] + phi[i, j-1] - 4 * phi[i, j]`

with indices wrapping around the edges.

A periodic grid has no outside, so the total charge must be zero. Subtract the
mean of `rho` first, and return a `phi` whose mean is zero.
