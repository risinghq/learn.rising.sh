# Hints

1. `iseven(n) || throw(ArgumentError("n must be even"))` stops an odd `n` on the
   first line.
2. With `y = f.(range(a, b; length = n + 1))`, the points with weight 4 are
   `y[2:2:end-1]` and the inner points with weight 2 are `y[3:2:end-2]`.
3. Julia counts from 1, so `y[2]` is $f ( x_1 )$, the first point with weight 4.
