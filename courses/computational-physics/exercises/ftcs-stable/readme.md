# FTCS stability

In `ftcs_stable.py`, write `is_stable(eta)`. A wave of wavenumber `k` on the
grid grows each step by the factor `amplification(eta, kdx)`, where `kdx` is `k`
times the grid spacing. The file already holds that function.

The method is stable when no wave grows: `|amplification|` is at most 1 for
every `kdx` from `0` to `pi`. Test `kdx = pi * j / 180` for `j` from 0 to 180.
Allow a rounding slack of `1e-12`. Return `True` or `False`.
