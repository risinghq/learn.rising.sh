import math

from renormalise import renormalise


def close(values, expected):
    assert len(values) == len(expected)
    assert all(abs(v - e) < 1e-12 for v, e in zip(values, expected))


def test_the_copy_lands_on_the_line_at_distance_d0():
    new_b, _ = renormalise([0.0, 0.0, 0.0], [3.0, 4.0, 0.0], 1.0)
    close(new_b, [0.6, 0.8, 0.0])


def test_the_offset_is_taken_from_a_not_from_the_origin():
    new_b, _ = renormalise([1.0, 1.0, 1.0], [1.0, 1.0, 3.0], 0.5)
    close(new_b, [1.0, 1.0, 1.5])


def test_the_growth_is_the_natural_log_of_the_gap_ratio():
    _, growth = renormalise([0.0, 0.0], [math.e * 0.1, 0.0], 0.1)
    assert abs(growth - 1.0) < 1e-12


def test_a_gap_of_four_times_d0_gives_log_four():
    _, growth = renormalise([1.0, 1.0, 1.0], [1.0, 1.0, 3.0], 0.5)
    assert abs(growth - math.log(4)) < 1e-12


def test_a_gap_already_at_d0_changes_nothing():
    new_b, growth = renormalise([2.0, 0.0], [2.0, 0.25], 0.25)
    close(new_b, [2.0, 0.25])
    assert abs(growth) < 1e-12


def test_a_shrunk_gap_is_pushed_out_and_gives_a_negative_log():
    new_b, growth = renormalise([0.0, 0.0], [0.0, 0.1], 0.4)
    close(new_b, [0.0, 0.4])
    assert abs(growth - math.log(0.25)) < 1e-12
