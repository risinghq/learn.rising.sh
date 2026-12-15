# Hints

1. The product for point `i` is 1 at `xs[i]` and 0 at every other `xs[j]`. That
   is why the sum passes through every point.
2. Start each term at `ys[i]` and multiply in one factor per `j != i`.
3. `len(set(xs)) != len(xs)` finds a repeated `x`.
