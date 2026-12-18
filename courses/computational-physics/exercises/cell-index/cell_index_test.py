from cell_index import cell_index


def test_origin_cell():
    got = cell_index([0.5, 0.5, 0.5], 8.0, 4)
    assert got == 0, f"Expected 0, got {got}."


def test_x_is_the_slowest_index():
    got = cell_index([2.5, 0.0, 0.0], 8.0, 4)
    assert got == 16, f"Expected 16, got {got}."


def test_y_and_z_strides():
    assert cell_index([0.0, 2.5, 0.0], 8.0, 4) == 4, "y step should be M."
    assert cell_index([0.0, 0.0, 7.9], 8.0, 4) == 3, "z is the last index."


def test_all_axes_together():
    got = cell_index([2.1, 4.1, 6.1], 8.0, 4)
    assert got == 1 * 16 + 2 * 4 + 3, f"Expected 27, got {got}."


def test_the_far_wall_wraps_to_cell_zero():
    got = cell_index([8.0, 0.0, 0.0], 8.0, 4)
    assert got == 0, f"Expected 0, got {got}."


def test_negative_position_wraps_to_the_last_cell():
    got = cell_index([-0.5, 0.0, 0.0], 8.0, 4)
    assert got == 48, f"Expected 48, got {got}."


def test_result_is_an_int():
    got = cell_index([1.0, 1.0, 1.0], 8.0, 4)
    assert isinstance(got, int), f"Expected an int, got {type(got).__name__}."
