from jacobi_sweep import jacobi_sweep

GRID = [
    [1, 2, 3, 4],
    [5, 0, 0, 6],
    [7, 0, 0, 8],
    [9, 10, 11, 12],
]


def test_one_sweep_uses_old_values_only():
    got = jacobi_sweep(GRID)
    want = [[1, 2, 3, 4], [5, 1.75, 2.25, 6], [7, 4.25, 4.75, 8], [9, 10, 11, 12]]
    assert got == want, f"Expected {want}, got {got}."


def test_the_boundary_stays_put():
    got = jacobi_sweep(GRID)
    assert got[0] == GRID[0] and got[-1] == GRID[-1], f"The top and bottom rows moved: {got}."
    assert [row[0] for row in got] == [1, 5, 7, 9], f"The left column moved: {got}."
    assert [row[-1] for row in got] == [4, 6, 8, 12], f"The right column moved: {got}."


def test_the_input_is_not_changed():
    grid = [row[:] for row in GRID]
    jacobi_sweep(grid)
    assert grid == GRID, f"The input grid changed to {grid}."


def test_a_flat_grid_is_a_fixed_point():
    grid = [[3.0] * 5 for _ in range(5)]
    assert jacobi_sweep(grid) == grid, "A grid of equal values must not change."


def test_a_single_interior_point_is_the_mean_of_four():
    got = jacobi_sweep([[0, 4, 0], [8, 99, 12], [0, 16, 0]])
    assert got[1][1] == 10.0, f"The mean of 4, 8, 12 and 16 is 10.0, got {got[1][1]!r}."
