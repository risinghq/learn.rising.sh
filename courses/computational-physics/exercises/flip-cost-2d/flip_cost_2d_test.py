from flip_cost_2d import flip_cost_2d

UP = [[1, 1, 1], [1, 1, 1], [1, 1, 1]]


def test_a_spin_in_an_aligned_grid():
    got = flip_cost_2d(UP, 0, 0, 1)
    assert got == 8, f"Expected 8, got {got}."


def test_a_lone_spin_gains_energy():
    grid = [[1, 1, 1], [1, -1, 1], [1, 1, 1]]
    got = flip_cost_2d(grid, 1, 1, 1)
    assert got == -8, f"Expected -8, got {got}."


def test_the_far_corner_wraps():
    grid = [[1, 1, 1], [1, 1, 1], [1, 1, -1]]
    got = flip_cost_2d(grid, 2, 2, 1)
    assert got == -8, f"Expected -8, got {got}."


def test_a_wide_grid_wraps_its_columns():
    grid = [[-1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]]
    got = flip_cost_2d(grid, 0, 3, 1)
    assert got == 4, f"Expected 4, got {got}."


def test_the_coupling_scales_the_cost():
    got = flip_cost_2d(UP, 1, 1, 0.5)
    assert got == 4, f"Expected 4, got {got}."
