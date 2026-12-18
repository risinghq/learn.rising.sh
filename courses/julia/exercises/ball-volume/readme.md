# The volume of a ball in six dimensions

The unit ball in `d` dimensions sits inside the cube `[-1, 1]^d`, whose volume
is `2^d`. Throw `n` random points into the cube. The share that lands inside the
ball, times `2^d`, estimates the ball's volume.

In `ball_volume.jl`, write `ball_volume(d, n, rng)`. It returns the tuple
`(volume, error_bar)`, where the error bar is the standard error of the mean of
the hits, scaled by the same `2^d`. Draw every number from `rng`.

The disc has area π and the 6-d ball has volume `π³/6 ≈ 5.17`. A hundred
thousand points should land within a few error bars of both.
