# Hints

1. Keep the previous row. Row `i` needs `T[i - 1][j - 1]` for every `j`.
2. The divisor is `4**j - 1`: 3 in the second column, 15 in the third, 63 in the
   fourth.
3. Row `i` has `i + 1` entries, so the last row ends at
   `T[levels - 1][levels - 1]`.
