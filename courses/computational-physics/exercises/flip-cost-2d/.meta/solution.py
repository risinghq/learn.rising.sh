def flip_cost_2d(grid, i, j, J):
    rows, cols = len(grid), len(grid[0])
    near = (
        grid[(i - 1) % rows][j]
        + grid[(i + 1) % rows][j]
        + grid[i][(j - 1) % cols]
        + grid[i][(j + 1) % cols]
    )
    return 2 * J * grid[i][j] * near
