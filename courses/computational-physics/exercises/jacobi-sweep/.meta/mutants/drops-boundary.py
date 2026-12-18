def jacobi_sweep(grid):
    rows, cols = len(grid), len(grid[0])
    new = [[0.0] * cols for _ in range(rows)]
    for i in range(1, rows - 1):
        for j in range(1, cols - 1):
            new[i][j] = (
                grid[i + 1][j] + grid[i - 1][j] + grid[i][j + 1] + grid[i][j - 1]
            ) / 4
    return new
