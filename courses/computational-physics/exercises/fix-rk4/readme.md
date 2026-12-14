# Fix the RK4 step

`rk4_step(f, y, dt)` in `fix_rk4.py` should advance a system by one fourth-order
Runge-Kutta step, but it is only accurate to second order: ten steps of the
oscillator `x'' = -x` miss `cos(1)` by about 1e-3 instead of 1e-6. Find the bug
and fix it.
