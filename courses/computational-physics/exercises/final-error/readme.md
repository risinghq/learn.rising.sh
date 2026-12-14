# Measure the error of a method

In `final_error.py`, write `final_error(method, dt)`. It integrates the
oscillator `x'' = -x` from `x = 1`, `v = 0` up to `t = 1` and returns how far
`x` is from the exact `cos(1)`, as a positive number.

`method` is `"euler"` or `"leapfrog"`. `dt` divides 1 exactly, so the run takes
`round(1 / dt)` steps. Any other method raises `ValueError`.
