# Hints

1. Make an `n` by `n` matrix `left` and a vector `right` of zeros.
2. Row 0 and the last row are `1` on the diagonal, with the old end value in
   `right`.
3. For an interior row `i`, set `left[i, i-1]` and `left[i, i+1]` to `-eta / 2`
   and `left[i, i]` to `1 + eta`.
4. `right[i]` is `(1 - eta) * temps[i] + eta / 2 * (temps[i+1] + temps[i-1])`.
5. Convert with `[float(x) for x in np.linalg.solve(left, right)]`.
