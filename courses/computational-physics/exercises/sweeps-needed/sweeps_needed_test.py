from sweeps_needed import sweeps_needed


def plate(size=10, top=100.0):
    grid = [[0.0] * size for _ in range(size)]
    grid[0] = [top] * size
    return grid


def test_gauss_seidel_takes_many_sweeps():
    got = sweeps_needed(plate(), 1.0, 1e-4)
    assert got == 87, f"Omega 1 needs 87 sweeps here, got {got!r}."


def test_overrelaxation_is_much_faster():
    got = sweeps_needed(plate(), 1.5, 1e-4)
    assert got == 21, f"Omega 1.5 needs 21 sweeps here, got {got!r}."


def test_too_much_overrelaxation_slows_down_again():
    got = sweeps_needed(plate(), 1.8, 1e-4)
    assert got == 61, f"Omega 1.8 needs 61 sweeps here, got {got!r}."


def test_the_grid_is_left_relaxed():
    grid = plate()
    sweeps_needed(grid, 1.5, 1e-4)
    assert abs(grid[5][5] - 20.441) < 0.01, f"The middle should be near 20.44, got {grid[5][5]!r}."


def test_a_tighter_tolerance_costs_sweeps():
    loose = sweeps_needed(plate(), 1.5, 1e-2)
    tight = sweeps_needed(plate(), 1.5, 1e-6)
    assert loose < tight, f"Loose {loose} should be below tight {tight}."
