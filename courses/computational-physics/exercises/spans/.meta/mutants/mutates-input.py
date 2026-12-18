import numpy as np


def spans(grid):
    rows, cols = grid.shape
    stack = [(0, j) for j in range(cols) if grid[0, j]]
    reached = False
    while stack:
        i, j = stack.pop()
        if not grid[i, j]:
            continue
        grid[i, j] = False
        if i == rows - 1:
            reached = True
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < rows and 0 <= b < cols and grid[a, b]:
                stack.append((a, b))
    return reached
