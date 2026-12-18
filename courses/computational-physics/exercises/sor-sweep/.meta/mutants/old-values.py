def sor_sweep(grid, omega):
    rows, cols = len(grid), len(grid[0])
    old = [row[:] for row in grid]
    change = 0.0
    for i in range(1, rows - 1):
        for j in range(1, cols - 1):
            residual = (
                old[i + 1][j] + old[i - 1][j] + old[i][j + 1] + old[i][j - 1]
            ) / 4 - old[i][j]
            grid[i][j] += omega * residual
            change = max(change, abs(omega * residual))
    return change
