# Hints

1. The slice width is `h = 2 * pi / slices`.
2. The midpoint of slice `i` is `t = -pi + (i + 0.5) * h`.
3. Add `f(t) * sin(n * t) * h` for every slice.
4. Divide the total by `pi` and round to 4 decimals.
