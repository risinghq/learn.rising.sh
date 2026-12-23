# Count the self-avoiding walks

In `count_walks.py`, write `count_walks(n)`.

A self-avoiding walk on the square lattice starts at the origin and makes `n`
steps of length 1 along an axis. It never visits a site twice. Return how many
different walks of `n` steps exist. Two walks are different when any step
differs, so `(0, 0) -> (1, 0)` and `(0, 0) -> (0, 1)` count as two.

`count_walks(0)` is 1: the empty walk.
