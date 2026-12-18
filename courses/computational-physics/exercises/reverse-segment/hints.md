# Hints

1. Name the four cities: `a = tour[i - 1]`, `b = tour[i]`, `c = tour[j]` and
   `d = tour[(j + 1) % len(tour)]`.
2. The old edges are `a-b` and `c-d`. The new edges are `a-c` and `b-d`.
3. `math.dist(p, q)` gives the distance between two points.
4. Build the new tour as `tour[:i] + tour[i:j + 1][::-1] + tour[j + 1:]`.
