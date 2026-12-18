# Escape time on every core

`escape_time(re, im, limit)` in `escape_parallel.py` is the escape-time loop
from the grids lesson. It is correct and runs on one core.

Make it run on all of Numba's threads without changing a single count. The grade
compares the result with the serial loop and measures how many cores the
function keeps busy: it needs more than 1.5 on average.
