def flip_cost_2d(grid, i, j, J):
    n = len(grid)
    near = grid[(i - 1) % n][j] + grid[(i + 1) % n][j] + grid[i][(j - 1) % n] + grid[i][(j + 1) % n]
    return 2 * J * grid[i][j] * near
