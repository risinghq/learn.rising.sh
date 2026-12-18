# Velocity autocorrelation

In `vacf.py`, write `vacf(vel, max_lag)`. `vel` is a NumPy array of shape
`(T, N, 3)`: the velocities of `N` atoms in `T` frames. Return an array of
length `max_lag + 1`.

Entry `k` is the mean of `v(t) . v(t + k)`, averaged over every origin `t` that
has a frame `k` steps later and over all atoms. Entry 0 is the mean squared
speed.

Do not normalise. The caller divides by entry 0 when it wants a curve that
starts at 1.
