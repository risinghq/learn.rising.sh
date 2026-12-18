# Mean squared displacement

In `path_msd.py`, write `path_msd(path, max_lag)`. `path` is a NumPy array of
shape `(T, N, 3)`: the unwrapped positions of `N` atoms in `T` frames. Return an
array of length `max_lag + 1`.

Entry `k` is the mean of `|r(t + k) - r(t)|^2`, averaged over every origin `t`
that has a frame `k` steps later and over all atoms. Entry 0 is 0.

Average over all origins, not only the first frame. Every pair of frames that is
`k` apart is one sample, so late lags still have a few samples.
