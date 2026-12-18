import numpy as np


def spans(grid):
    rows, cols = grid.shape
    seen = np.zeros_like(grid, dtype=bool)
    tops = [j for j in range(cols) if grid[0, j]][:1]
    stack = [(0, j) for j in tops]
    for i, j in stack:
        seen[i, j] = True
    while stack:
        i, j = stack.pop()
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < rows and 0 <= b < cols and grid[a, b] and not seen[a, b]:
                seen[a, b] = True
                stack.append((a, b))
    return bool(seen[-1].any())
