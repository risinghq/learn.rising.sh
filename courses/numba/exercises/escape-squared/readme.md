# Escape time, faster

`escape_squared.py` holds the escape-time function from the last lesson,
compiled and correct. For each point $c = x + i y$ it starts from $z_0 = 0$,
repeats $z_(n + 1) = z_n^2 + c$ and returns the first $n$ with $| z_n | > 2$, or
`limit`.

It is too slow for this exercise: the grade asks for 15 times the speed of the
same loops in plain Python, and the starter reaches about 9. Make it faster
without changing a result.

Keep `@njit`. The grade checks that `escape_time` stays compiled.
