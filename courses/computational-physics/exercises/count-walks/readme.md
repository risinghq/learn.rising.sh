# Count the self-avoiding walks

In `count_walks.py`, write `count_walks(n)`.

A self-avoiding walk on the square lattice starts at the origin and makes `n`
steps of length 1 along an axis. It never visits a site twice. Return how many
different walks of `n` steps exist. Walks that differ only by the order of their
steps count once per step sequence: `(0, 0) -> (1, 0)` and `(0, 0) -> (0, 1)`
are different walks.

`count_walks(0)` is 1: the empty walk.
