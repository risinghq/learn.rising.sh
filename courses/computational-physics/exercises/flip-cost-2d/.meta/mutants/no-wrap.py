def flip_cost_2d(grid, i, j, J):
    near = grid[i - 1][j] + grid[i + 1][j] + grid[i][j - 1] + grid[i][j + 1]
    return 2 * J * grid[i][j] * near
