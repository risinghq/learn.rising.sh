# Find where the ball lands

In `landing_range.py`, write `landing_range(angle, c, v0=10.0, dt=0.01)`. The
file already holds `rk4_step`, gravity `G = 9.8` and imports.

A ball leaves the origin at `angle` degrees with speed `v0`. Gravity pulls it
down and drag pushes against its velocity:

$$
dot(v)_x = - c thin | v | thin v_x , quad dot(v)_y = - g - c thin | v | thin v_y
$$

Step it with RK4. When a step ends below $y = 0$, return $x$ where the straight
line between the start and the end of that step crosses $y = 0$.

At $c = 0$ the range is $v_0^2 sin ( 2 theta ) / g$.
