# The radial distribution function

In `rdf_histogram.py`, write `rdf_histogram(pos, L, nbins, rmax)`. `pos` is a
NumPy array of shape `(N, 3)` in a periodic cubic box of length `L`. Return the
array `g` of length `nbins`, where bin `k` covers `r` from `k * dr` to
`(k + 1) * dr` and `dr = rmax / nbins`. Take `rmax <= L / 2`.

1. Count every pair once, using the minimum image for the distance.
2. Add 2 to the bin of each pair, one for each atom.
3. Divide bin `k` by the count an ideal gas would give:
   `N * rho * 4 * pi / 3 * ((k + 1)**3 - k**3) * dr**3`, with `rho = N / L**3`.

An ideal gas gives `g = 1` everywhere.
