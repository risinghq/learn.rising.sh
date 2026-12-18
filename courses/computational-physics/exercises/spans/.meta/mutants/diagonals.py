import numpy as np


def spans(grid):
    rows, cols = grid.shape
    seen = np.zeros_like(grid, dtype=bool)
    stack = [(0, j) for j in range(cols) if grid[0, j]]
    for i, j in stack:
        seen[i, j] = True
    while stack:
        i, j = stack.pop()
        for da in (-1, 0, 1):
            for db in (-1, 0, 1):
                a, b = i + da, j + db
                if 0 <= a < rows and 0 <= b < cols and grid[a, b] and not seen[a, b]:
                    seen[a, b] = True
                    stack.append((a, b))
    return bool(seen[-1].any())
