# Hints

1. Copy the grid first: `new = [row[:] for row in grid]`.
2. Loop `i` over `1` to `len(grid) - 2` and `j` over the same range for columns.
3. Read the four neighbours from `grid`. Write the result into `new`.
4. Divide the sum of the four neighbours by 4.
