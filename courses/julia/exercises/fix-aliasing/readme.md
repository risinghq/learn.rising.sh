# Every state looks the same

`trajectory(step, y0, n)` returns a vector of `n + 1` states: the start, then
the result of each of `n` steps. `step(y)` returns the next state as a new
vector.

The starter runs, but every entry of its answer is the same vector. Find why and
fix it. The result must hold the true history, and `y0` must stay as the caller
gave it.
