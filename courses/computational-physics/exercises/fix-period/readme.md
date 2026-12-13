# Fix the period measurement

The `period(theta0, dt=0.001)` in `fix_period.py` measures the pendulum's
period, but it gives almost 2π for any amplitude. With `theta0 = 1` it should
give 6.70. Find the bug and fix it.
