# Reverse segment

In `reverse_segment.py`, write `reverse_segment(cities, tour, i, j, kT, u)`.
`cities` is a list of `(x, y)` points. `tour` is a list of city indices, visited
in order and then back from the last to the first. `1 <= i < j < len(tour)`.

The move reverses the stretch `tour[i..j]`, both ends included. Only two edges
change: the one into `tour[i]` and the one out of `tour[j]`. The edge out of the
last city wraps to the first.

1. Find the change in tour length. The new edges minus the old edges.
2. Accept when the change is not positive, or when `u < exp(-change / kT)`.
3. On accept, return the tour with the stretch reversed. Otherwise return the
   tour as it was.

The input list must not change.
