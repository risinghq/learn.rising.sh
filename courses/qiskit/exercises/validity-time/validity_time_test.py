from validity_time import validity_time


def test_returns_the_first_time_the_measure_leaves_the_tolerance():
    got = validity_time([0, 1, 2, 3], [1, 1, 1, 1], [1, 0.95, 0.8, 0.5], 0.1)
    assert got == 2, f"With errors [0, 0.05, 0.2, 0.5] and tol = 0.1, `validity_time` returns {got!r}."


def test_returns_none_if_it_never_exceeds_the_tolerance():
    got = validity_time([0, 1], [1, 1], [1, 1.05], 0.1)
    assert got is None, f"With errors [0, 0.05] and tol = 0.1, `validity_time` returns {got!r}."


def test_after_a_dip():
    got = validity_time([0, 1, 2, 3, 4], [1, 1, 1, 1, 1], [1, 0.7, 1, 1, 0.6], 0.2)
    assert got == 1, f"With errors [0, 0.3, 0, 0, 0.4] and tol = 0.2, `validity_time` returns {got!r}."


def test_error_equal_to_tolerance():
    got = validity_time([0, 1, 2], [0, 0, 0], [0, 0.5, 0.75], 0.5)
    assert got == 2, f"With errors [0, 0.5, 0.75] and tol = 0.5, `validity_time` returns {got!r}."


def test_measure_above_reference():
    got = validity_time([0.0, 0.5, 1.0], [0, 0, 0], [0, 0.05, -0.4], 0.1)
    assert got == 1.0, f"With the measure [0, 0.05, -0.4], the reference [0, 0, 0] and tol = 0.1, `validity_time` returns {got!r}."
