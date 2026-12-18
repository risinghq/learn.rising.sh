from sor_sweep import sor_sweep

START = [
    [1, 2, 3, 4],
    [5, 0, 0, 6],
    [7, 0, 0, 8],
    [9, 10, 11, 12],
]


def close(a, b):
    return all(abs(x - y) < 1e-9 for ra, rb in zip(a, b) for x, y in zip(ra, rb))


def test_omega_one_is_gauss_seidel():
    grid = [row[:] for row in START]
    sor_sweep(grid, 1.0)
    want = [[1, 2, 3, 4], [5, 1.75, 2.6875, 6], [7, 4.6875, 6.59375, 8], [9, 10, 11, 12]]
    assert close(grid, want), f"New values must feed later points. Got {grid}."


def test_it_returns_the_largest_change():
    grid = [row[:] for row in START]
    got = sor_sweep(grid, 1.0)
    assert abs(got - 6.59375) < 1e-9, f"The largest change is 6.59375, got {got!r}."


def test_overrelaxation_adds_more_of_the_residual():
    grid = [row[:] for row in START]
    got = sor_sweep(grid, 1.5)
    want = [[1, 2, 3, 4], [5, 2.625, 4.359375, 6], [7, 7.359375, 11.51953125, 8], [9, 10, 11, 12]]
    assert close(grid, want), f"Omega 1.5 should give {want}, got {grid}."
    assert abs(got - 11.51953125) < 1e-9, f"The change includes omega: 11.51953125, got {got!r}."


def test_the_boundary_stays_put():
    grid = [row[:] for row in START]
    sor_sweep(grid, 1.7)
    assert grid[0] == START[0] and grid[-1] == START[-1], f"A boundary row moved: {grid}."
    assert [row[0] for row in grid] == [1, 5, 7, 9], f"A boundary column moved: {grid}."


def test_a_settled_grid_changes_nothing():
    grid = [[2.0] * 5 for _ in range(5)]
    assert sor_sweep(grid, 1.4) == 0.0, "A flat grid has no residual."
