# Time the divergence of two trajectories

`divergence.py` already has `lorenz` and `rk4_step`. Write
`divergence_time(eps, dt=0.01, limit=1.0)`.

Start one trajectory at `[1.0, 1.0, 1.0]` and another at
`[1.0 + eps, 1.0, 1.0]`. Advance both with `rk4_step`. After each step, measure
the straight-line distance between the two states. Return the time `t` at the
first step where the distance reaches `limit`. The time after `n` steps is
`n * dt`.
