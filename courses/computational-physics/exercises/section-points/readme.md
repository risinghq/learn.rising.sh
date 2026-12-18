# Count the section points

In `section_points.py`, write `section_points(f)`. The file already holds
`accel` and `rk4` for the driven pendulum with $alpha = 0.2$ and $omega =
0.666$.

Start at $theta = 0.2$, $dot(theta) = 0$, $t = 0$. Use 200 RK4 steps per push
period $2 pi / omega$. After each period you have one section point. Drop the
first 60 periods and keep the next 40. Wrap each $theta$ into $[-pi, pi)$ with
`(theta + pi) % (2 * pi) - pi`, and round both $theta$ and $dot(theta)$ to 2
decimals. Return the number of distinct pairs.

At $f = 0.1$ the answer is 1. At $f = 0.9$ it is 2.
