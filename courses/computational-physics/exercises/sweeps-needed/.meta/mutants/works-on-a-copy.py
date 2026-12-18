def sor_sweep(grid, omega):
    rows, cols = len(grid), len(grid[0])
    change = 0.0
    for i in range(1, rows - 1):
        for j in range(1, cols - 1):
            residual = (
                grid[i + 1][j] + grid[i - 1][j] + grid[i][j + 1] + grid[i][j - 1]
            ) / 4 - grid[i][j]
            grid[i][j] += omega * residual
            change = max(change, abs(omega * residual))
    return change


def sweeps_needed(grid, omega, tolerance):
    work = [row[:] for row in grid]
    sweeps = 0
    while True:
        sweeps += 1
        if sor_sweep(work, omega) < tolerance:
            return sweeps
