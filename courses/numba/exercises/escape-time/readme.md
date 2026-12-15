# Escape time

In `escape_time.py`, write `escape_time(re, im, limit)`. `re` and `im` are 1D
arrays; together they make a grid of points $c = x + i y$, with $x$ from `re`
and $y$ from `im`. Return an integer array with one row per value of `im` and
one column per value of `re`.

For each point, start from $z_0 = 0$ and repeat $z_(n + 1) = z_n^2 + c$. The
entry is the first $n$ with $| z_n | > 2$, or `limit` when that does not happen
within `limit` steps. The points that reach the limit draw the Mandelbrot set.

Keep `@njit`: the grade checks that `escape_time` stays compiled and asks for 4
times the speed of the same loops in plain Python.
